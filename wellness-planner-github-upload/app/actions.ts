"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ShoppingItemStatus } from "@prisma/client";

import { signIn, signOut } from "@/auth";
import { canRegeneratePlan } from "@/lib/auth/protection";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { shoppingWeekStart, todayKey } from "@/lib/date";
import {
  ensureAppDataForUser,
  regenerateFuturePlan,
  regenerateWeeklyShoppingList,
} from "@/lib/planner/service";
import { numberOrNull, textValue } from "@/lib/utils";

export async function authenticateAction(formData: FormData) {
  const email = textValue(formData.get("email"));
  const password = textValue(formData.get("password"));
  const callbackUrl = textValue(formData.get("callbackUrl")) || "/today";

  await signIn("credentials", {
    email,
    password,
    redirectTo: callbackUrl,
  });
}

export async function signOutAction() {
  await signOut({
    redirectTo: "/auth/sign-in",
  });
}

export async function toggleMealCompletionAction(formData: FormData) {
  const user = await requireUser();
  const assignmentId = textValue(formData.get("assignmentId"));

  const assignment = await prisma.dailyMealAssignment.findFirst({
    where: {
      id: assignmentId,
      dailyPlan: { userId: user.id },
    },
    select: { id: true, isCompleted: true, dailyPlan: { select: { planDate: true } } },
  });

  if (!assignment) {
    return;
  }

  await prisma.dailyMealAssignment.update({
    where: { id: assignment.id },
    data: {
      isCompleted: !assignment.isCompleted,
      completedAt: assignment.isCompleted ? null : new Date(),
    },
  });

  revalidatePath("/today");
  revalidatePath(`/days/${assignment.dailyPlan.planDate}`);
}

export async function toggleChecklistItemAction(formData: FormData) {
  const user = await requireUser();
  const itemId = textValue(formData.get("itemId"));

  const item = await prisma.completionStatus.findFirst({
    where: {
      id: itemId,
      dailyPlan: { userId: user.id },
    },
    include: {
      dailyPlan: true,
    },
  });

  if (!item) {
    return;
  }

  await prisma.completionStatus.update({
    where: { id: item.id },
    data: {
      isCompleted: !item.isCompleted,
      completedAt: item.isCompleted ? null : new Date(),
    },
  });

  revalidatePath("/today");
  revalidatePath(`/days/${item.dailyPlan.planDate}`);
}

export async function updateDailyNoteAction(formData: FormData) {
  const user = await requireUser();
  const planId = textValue(formData.get("planId"));
  const contentMarkdown = textValue(formData.get("contentMarkdown"));

  const plan = await prisma.dailyPlan.findFirst({
    where: {
      id: planId,
      userId: user.id,
    },
    include: {
      notes: {
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!plan) {
    return;
  }

  if (plan.notes[0]) {
    await prisma.note.update({
      where: { id: plan.notes[0].id },
      data: { contentMarkdown },
    });
  } else {
    await prisma.note.create({
      data: {
        userId: user.id,
        dailyPlanId: plan.id,
        noteDate: plan.planDate,
        contentMarkdown,
      },
    });
  }

  revalidatePath("/today");
  revalidatePath(`/days/${plan.planDate}`);
}

export async function regeneratePlanAction(formData: FormData) {
  const user = await requireUser();
  const planDate = textValue(formData.get("planDate"));

  const plan = await prisma.dailyPlan.findUnique({
    where: {
      userId_planDate: {
        userId: user.id,
        planDate,
      },
    },
    include: {
      mealAssignments: true,
      workoutAssignment: {
        include: { exercises: { include: { setLogs: true } } },
      },
      cardioAssignment: true,
    },
  });

  const hasCompletion =
    !!plan?.completedAt ||
    !!plan?.mealAssignments.some((item) => item.isCompleted) ||
    !!plan?.workoutAssignment?.isCompleted ||
    !!plan?.cardioAssignment?.isCompleted ||
    !!plan?.workoutAssignment?.exercises.some((exercise) =>
      exercise.setLogs.some((set) => set.isCompleted),
    );

  if (!canRegeneratePlan(planDate, todayKey(), hasCompletion)) {
    return;
  }

  await regenerateFuturePlan(user.id, planDate);
  await regenerateWeeklyShoppingList(user.id, planDate);

  revalidatePath("/today");
  revalidatePath(`/days/${planDate}`);
  revalidatePath("/week");
  revalidatePath("/grocery");
}

export async function updateSetLogAction(formData: FormData) {
  const user = await requireUser();
  const setLogId = textValue(formData.get("setLogId"));
  const actualWeightKg = numberOrNull(formData.get("actualWeightKg"));
  const note = textValue(formData.get("note"));
  const completed = textValue(formData.get("completed")) === "on";

  const setLog = await prisma.setLog.findFirst({
    where: {
      id: setLogId,
      workoutExerciseAssignment: {
        dailyWorkoutAssignment: {
          dailyPlan: { userId: user.id },
        },
      },
    },
    include: {
      workoutExerciseAssignment: {
        include: {
          dailyWorkoutAssignment: {
            include: { dailyPlan: true },
          },
        },
      },
    },
  });

  if (!setLog) {
    return;
  }

  await prisma.setLog.update({
    where: { id: setLog.id },
    data: {
      actualWeightKg,
      note: note || null,
      isCompleted: completed,
      completedAt: completed ? new Date() : null,
    },
  });

  const exercise = await prisma.workoutExerciseAssignment.findUnique({
    where: { id: setLog.workoutExerciseAssignmentId },
    include: { setLogs: true },
  });

  if (exercise) {
    const actualValues = exercise.setLogs
      .map((item) => item.actualWeightKg)
      .filter((value): value is number => value !== null);

    await prisma.workoutExerciseAssignment.update({
      where: { id: exercise.id },
      data: {
        actualWeightKg:
          actualValues.length > 0
            ? Number(
                (
                  actualValues.reduce((sum, value) => sum + value, 0) /
                  actualValues.length
                ).toFixed(1),
              )
            : null,
        isCompleted:
          exercise.setLogs.length > 0 &&
          exercise.setLogs.every((item) => item.id === setLog.id ? completed : item.isCompleted),
      },
    });
  }

  const workoutId = setLog.workoutExerciseAssignment.dailyWorkoutAssignment.id;
  const planDate =
    setLog.workoutExerciseAssignment.dailyWorkoutAssignment.dailyPlan.planDate;

  revalidatePath(`/workouts/${workoutId}`);
  revalidatePath(`/days/${planDate}`);
  revalidatePath("/today");
  revalidatePath("/progress");
}

export async function toggleWorkoutCompletionAction(formData: FormData) {
  const user = await requireUser();
  const assignmentId = textValue(formData.get("assignmentId"));

  const assignment = await prisma.dailyWorkoutAssignment.findFirst({
    where: {
      id: assignmentId,
      dailyPlan: { userId: user.id },
    },
    include: {
      dailyPlan: true,
    },
  });

  if (!assignment) {
    return;
  }

  await prisma.dailyWorkoutAssignment.update({
    where: { id: assignment.id },
    data: {
      isCompleted: !assignment.isCompleted,
      completedAt: assignment.isCompleted ? null : new Date(),
    },
  });

  revalidatePath(`/workouts/${assignment.id}`);
  revalidatePath(`/days/${assignment.dailyPlan.planDate}`);
  revalidatePath("/today");
}

export async function toggleCardioCompletionAction(formData: FormData) {
  const user = await requireUser();
  const cardioId = textValue(formData.get("cardioId"));

  const cardio = await prisma.cardioAssignment.findFirst({
    where: {
      id: cardioId,
      dailyPlan: { userId: user.id },
    },
    include: { dailyPlan: true },
  });

  if (!cardio) {
    return;
  }

  await prisma.cardioAssignment.update({
    where: { id: cardio.id },
    data: {
      isCompleted: !cardio.isCompleted,
      completedAt: cardio.isCompleted ? null : new Date(),
    },
  });

  revalidatePath(`/days/${cardio.dailyPlan.planDate}`);
  revalidatePath("/today");
}

export async function updateShoppingItemStatusAction(formData: FormData) {
  const user = await requireUser();
  const itemId = textValue(formData.get("itemId"));
  const status = textValue(formData.get("status")) as ShoppingItemStatus;

  const item = await prisma.weeklyShoppingListItem.findFirst({
    where: {
      id: itemId,
      weeklyShoppingList: { userId: user.id },
    },
  });

  if (!item) {
    return;
  }

  await prisma.weeklyShoppingListItem.update({
    where: { id: item.id },
    data: { status },
  });

  revalidatePath("/grocery");
}

export async function addShoppingItemAction(formData: FormData) {
  const user = await requireUser();
  const listId = textValue(formData.get("listId"));
  const name = textValue(formData.get("name"));
  const quantity = numberOrNull(formData.get("quantity"));
  const unit = textValue(formData.get("unit"));
  const note = textValue(formData.get("manualNote"));

  if (!name) {
    return;
  }

  const list = await prisma.weeklyShoppingList.findFirst({
    where: {
      id: listId,
      userId: user.id,
    },
  });

  if (!list) {
    return;
  }

  const lastItem = await prisma.weeklyShoppingListItem.findFirst({
    where: { weeklyShoppingListId: list.id },
    orderBy: { sortOrder: "desc" },
  });

  await prisma.weeklyShoppingListItem.create({
    data: {
      weeklyShoppingListId: list.id,
      name,
      normalizedName: name.toLowerCase(),
      quantity,
      unit: unit || null,
      category: "MISCELLANEOUS",
      meals: [],
      status: ShoppingItemStatus.TO_BUY,
      manualNote: note || null,
      isManual: true,
      sortOrder: (lastItem?.sortOrder ?? 0) + 1,
    },
  });

  revalidatePath("/grocery");
}

export async function deleteShoppingItemAction(formData: FormData) {
  const user = await requireUser();
  const itemId = textValue(formData.get("itemId"));

  const item = await prisma.weeklyShoppingListItem.findFirst({
    where: {
      id: itemId,
      weeklyShoppingList: { userId: user.id },
    },
  });

  if (!item) {
    return;
  }

  await prisma.weeklyShoppingListItem.update({
    where: { id: item.id },
    data: {
      deletedAt: new Date(),
    },
  });

  revalidatePath("/grocery");
}

export async function addProgressLogAction(formData: FormData) {
  const user = await requireUser();
  const loggedOn = textValue(formData.get("loggedOn")) || todayKey();
  const weightKg = numberOrNull(formData.get("weightKg"));
  const waistCm = numberOrNull(formData.get("waistCm"));
  const energyScore = numberOrNull(formData.get("energyScore"));
  const notesMarkdown = textValue(formData.get("notesMarkdown"));

  await prisma.progressLog.upsert({
    where: {
      userId_loggedOn: {
        userId: user.id,
        loggedOn,
      },
    },
    update: {
      weightKg,
      waistCm,
      energyScore,
      notesMarkdown: notesMarkdown || null,
    },
    create: {
      userId: user.id,
      loggedOn,
      weightKg,
      waistCm,
      energyScore,
      notesMarkdown: notesMarkdown || null,
      adherenceScore: null,
      sleepHours: null,
    },
  });

  revalidatePath("/progress");
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requireUser();
  const hydrationTargetLiters = numberOrNull(formData.get("hydrationTargetLiters"));
  const foodPreferences = textValue(formData.get("foodPreferences"));
  const dislikes = textValue(formData.get("dislikes"));
  const workoutPreferences = textValue(formData.get("workoutPreferences"));
  const pantryStaples = textValue(formData.get("pantryStaples"));

  await prisma.profile.update({
    where: { userId: user.id },
    data: {
      hydrationTargetLiters: hydrationTargetLiters ?? 2.6,
    },
  });

  await prisma.preferences.update({
    where: { userId: user.id },
    data: {
      foodPreferences: foodPreferences
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      dislikes: dislikes
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      workoutPreferences: workoutPreferences
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      pantryStaples: pantryStaples
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    },
  });

  await regenerateWeeklyShoppingList(user.id, shoppingWeekStart(todayKey()));

  revalidatePath("/settings");
  revalidatePath("/grocery");
  revalidatePath("/calendar");
}

export async function deleteMyDataAction() {
  const user = await requireUser();

  await prisma.note.deleteMany({ where: { userId: user.id } });
  await prisma.progressLog.deleteMany({ where: { userId: user.id } });
  await prisma.weeklyShoppingList.deleteMany({ where: { userId: user.id } });
  await prisma.dailyPlan.deleteMany({ where: { userId: user.id } });
  await prisma.generationLog.deleteMany({ where: { userId: user.id } });

  await ensureAppDataForUser(user.id);

  revalidatePath("/today");
  revalidatePath("/grocery");
  revalidatePath("/progress");
  revalidatePath("/week");
  redirect("/today");
}
