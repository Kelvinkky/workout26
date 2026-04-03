import Link from "next/link";

import { Card } from "@/components/card";
import { DayPlan } from "@/components/day-plan";
import { MetricPill } from "@/components/metric-pill";
import { SectionHeader } from "@/components/section-header";
import { requireUser } from "@/lib/auth/session";
import { calculatePlanCompletion, getTodayDashboardData } from "@/lib/planner/queries";

export default async function TodayPage() {
  const user = await requireUser();
  const { plan, weekPlans, recentPlans, tomorrowDate } = await getTodayDashboardData(user.id);

  const lastSeven = recentPlans.slice(0, 7);
  const completedDays = lastSeven.filter((item) => {
    const checklistCount =
      item.mealAssignments.filter((meal) => meal.isCompleted).length +
      Number(item.workoutAssignment?.isCompleted ?? false) +
      Number(item.cardioAssignment?.isCompleted ?? false);
    return checklistCount >= 3;
  }).length;

  const todayCompletion = calculatePlanCompletion(plan);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <SectionHeader
              eyebrow="Today"
              title="One clear plan"
              detail="Meals, training, and recovery"
            />
            <p className="max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">
              Northline prepares tomorrow&apos;s plan at 8:00 pm Toronto time and falls back on app open if anything was missed.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MetricPill label="Weekly consistency" value={`${completedDays}/7 days`} tone="accent" />
            <MetricPill label="Today" value={`${todayCompletion}%`} tone="success" />
            <MetricPill label="Week loaded" value={`${weekPlans.length} days`} />
          </div>
        </div>
      </Card>

      <DayPlan plan={plan} heading="Today dashboard" />

      <Card>
        <SectionHeader eyebrow="Tomorrow" title="Preview" detail={tomorrowDate} />
        <div className="mt-5 flex items-center justify-between gap-3 rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Tomorrow is generated automatically at 8:00 pm Toronto time, and future days still open cleanly from the calendar or weekly view whenever you want to plan ahead.
            </p>
          </div>
          <Link
            href={`/days/${tomorrowDate}`}
            className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            Open tomorrow
          </Link>
        </div>
      </Card>
    </div>
  );
}
