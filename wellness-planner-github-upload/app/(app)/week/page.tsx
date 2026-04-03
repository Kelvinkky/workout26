import Link from "next/link";

import { Card } from "@/components/card";
import { SectionHeader } from "@/components/section-header";
import { friendlyDate, todayKey } from "@/lib/date";
import { requireUser } from "@/lib/auth/session";
import { calculatePlanCompletion, getWeeklyPlansForView } from "@/lib/planner/queries";

export default async function WeekPage() {
  const user = await requireUser();
  const plans = await getWeeklyPlansForView(user.id, todayKey());

  return (
    <div className="space-y-6">
      <Card className="app-fade-up-delay-1">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionHeader
              eyebrow="Week"
              title="Seven-day overview"
              detail="Meals, training, and completion"
            />
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">
              Open any day to see the full meal plan, workout details, grocery impact, and notes.
            </p>
          </div>
          <Link
            href="/calendar"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/70 px-4 py-2.5 text-sm font-medium text-slate-700 shadow-[0_14px_30px_-24px_rgba(15,23,42,0.8)] transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/10"
          >
            Open month calendar
          </Link>
        </div>
      </Card>

      <div className="grid gap-4">
        {plans.map((plan, index) => {
          const completion = calculatePlanCompletion(plan);
          const breakfast = plan.mealAssignments.find((item) => item.slot === "BREAKFAST");
          const dinner = plan.mealAssignments.find((item) => item.slot === "DINNER");

          return (
            <Card key={plan.id} className={index < 3 ? "app-fade-up-delay-2" : "app-fade-up-delay-3"}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-lg font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                      {friendlyDate(plan.planDate)}
                    </p>
                    <span className="rounded-full bg-slate-100/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {completion}% complete
                    </span>
                  </div>
                  <p className="max-w-3xl text-sm leading-7 text-slate-500 dark:text-slate-400">
                    {plan.quickStatus}
                  </p>
                  <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                    <p>Breakfast: {breakfast?.meal.title ?? "Not planned"}</p>
                    <p>Dinner: {dinner?.meal.title ?? "Not planned"}</p>
                    <p>Workout: {plan.workoutAssignment?.title ?? "Rest / mobility"}</p>
                    <p>Calories: {plan.calorieTarget} kcal</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link
                    href={`/days/${plan.planDate}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-slate-950 px-4 py-2.5 text-sm font-medium text-white shadow-[0_16px_30px_-22px_rgba(15,23,42,0.9)] transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                  >
                    Open day
                  </Link>
                  <Link
                    href="/grocery"
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/70 px-4 py-2.5 text-sm font-medium text-slate-700 shadow-[0_14px_30px_-24px_rgba(15,23,42,0.8)] transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    Grocery
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
