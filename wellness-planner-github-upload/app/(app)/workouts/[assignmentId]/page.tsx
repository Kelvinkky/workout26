import { notFound } from "next/navigation";

import {
  toggleWorkoutCompletionAction,
  updateSetLogAction,
} from "@/app/actions";
import { Card } from "@/components/card";
import { MarkdownContent } from "@/components/markdown-content";
import { SectionHeader } from "@/components/section-header";
import { requireUser } from "@/lib/auth/session";
import {
  getCardioForWorkoutAssignment,
  getWorkoutAssignmentById,
} from "@/lib/planner/queries";

export default async function WorkoutDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const user = await requireUser();
  const [assignment, cardio] = await Promise.all([
    getWorkoutAssignmentById(user.id, assignmentId),
    getCardioForWorkoutAssignment(user.id, assignmentId),
  ]);

  if (!assignment) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <SectionHeader
              eyebrow="Workout detail"
              title={assignment.title}
              detail={`${assignment.dailyPlan.planDate} · ${assignment.estimatedMinutes} min`}
            />
            <div className="mt-4">
              <MarkdownContent source={assignment.warmupMarkdown} />
            </div>
          </div>
          <form action={toggleWorkoutCompletionAction}>
            <input type="hidden" name="assignmentId" value={assignment.id} />
            <button
              type="submit"
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                assignment.isCompleted
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              }`}
            >
              {assignment.isCompleted ? "Workout done" : "Mark workout done"}
            </button>
          </form>
        </div>
      </Card>

      <Card>
        <SectionHeader eyebrow="Sequence" title="Exercise order" />
        <div className="mt-6 space-y-5">
          {assignment.exercises.map((exercise) => (
            <div
              key={exercise.id}
              className="rounded-[28px] border border-slate-200/80 p-4 dark:border-white/10"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold tracking-tight">{exercise.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {exercise.sets} sets · {exercise.repsText} · rest {exercise.restSeconds}s · target{" "}
                    {exercise.targetWeightKg ? `${exercise.targetWeightKg} kg` : "bodyweight"}
                  </p>
                  <MarkdownContent source={exercise.coachingMarkdown} />
                </div>
                <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  Suggested load: {exercise.targetWeightKg ? `${exercise.targetWeightKg} kg` : "Bodyweight"}
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {exercise.setLogs.map((setLog) => (
                  <form
                    key={setLog.id}
                    action={updateSetLogAction}
                    className="grid gap-3 rounded-3xl border border-slate-200/80 p-3 md:grid-cols-[0.7fr_0.9fr_1fr_auto] md:items-center dark:border-white/10"
                  >
                    <input type="hidden" name="setLogId" value={setLog.id} />
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        Set {setLog.setNumber}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {setLog.targetReps}
                      </p>
                    </div>
                    <input
                      type="number"
                      name="actualWeightKg"
                      step="0.5"
                      defaultValue={setLog.actualWeightKg ?? setLog.targetWeightKg ?? ""}
                      placeholder="Actual kg"
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
                    />
                    <input
                      type="text"
                      name="note"
                      defaultValue={setLog.note ?? ""}
                      placeholder="good / too easy / too heavy"
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
                    />
                    <label className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 dark:bg-white/10 dark:text-slate-200">
                      <input
                        type="checkbox"
                        name="completed"
                        defaultChecked={setLog.isCompleted}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      Complete
                    </label>
                    <div className="md:col-span-4">
                      <button
                        type="submit"
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        Save set
                      </button>
                    </div>
                  </form>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {cardio ? (
        <Card>
          <SectionHeader eyebrow="Cardio" title={cardio.title} />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            {cardio.durationMinutes} min · keep heart rate under {cardio.hrCap} bpm
          </p>
          <div className="mt-4">
            <MarkdownContent source={cardio.instructionsMarkdown} />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
