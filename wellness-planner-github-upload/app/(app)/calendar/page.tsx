import Link from "next/link";

import { Card } from "@/components/card";
import { SectionHeader } from "@/components/section-header";
import {
  addMonthsToMonthKey,
  currentMonthKey,
  monthLabel,
  subMonthsFromMonthKey,
  todayKey,
} from "@/lib/date";
import { requireUser } from "@/lib/auth/session";
import { calculatePlanCompletion, getCalendarMonthView } from "@/lib/planner/queries";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const params = await searchParams;
  const monthKey = params.month ?? currentMonthKey();
  const user = await requireUser();
  const calendar = await getCalendarMonthView(user.id, monthKey);
  const today = todayKey();

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader eyebrow="Calendar" title={monthLabel(monthKey)} detail="Past and future plans" />
          <div className="flex flex-wrap gap-3">
            <Link
              href="/week"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Week view
            </Link>
            <Link
              href={`/calendar?month=${subMonthsFromMonthKey(monthKey, 1)}`}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Previous
            </Link>
            <Link
              href={`/calendar?month=${addMonthsToMonthKey(monthKey, 1)}`}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Next
            </Link>
          </div>
        </div>
      </Card>

      <Card>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:gap-2 sm:text-xs sm:tracking-[0.18em] dark:text-slate-500">
          {[
            { compact: "Su", full: "Sun" },
            { compact: "M", full: "Mon" },
            { compact: "Tu", full: "Tue" },
            { compact: "W", full: "Wed" },
            { compact: "Th", full: "Thu" },
            { compact: "F", full: "Fri" },
            { compact: "Sa", full: "Sat" },
          ].map((day) => (
            <div key={day.full} className="px-2 py-3">
              <span className="sm:hidden">{day.compact}</span>
              <span className="hidden sm:inline">{day.full}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {calendar.plans.map(({ dateKey, plan }) => {
            const isCurrentMonth = dateKey.startsWith(monthKey);
            const isToday = dateKey === today;
            const completion = calculatePlanCompletion(plan);

            return (
              <Link
                key={dateKey}
                href={`/days/${dateKey}`}
                className={`min-h-20 rounded-[1.25rem] border p-2 transition hover:-translate-y-0.5 sm:min-h-28 sm:rounded-3xl sm:p-3 ${
                  isCurrentMonth
                    ? "border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/6"
                    : "border-slate-200/40 bg-slate-50/60 opacity-65 dark:border-white/6 dark:bg-white/4"
                } ${isToday ? "ring-2 ring-teal-500/60" : ""}`}
              >
                <div className="flex h-full flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 sm:text-sm dark:text-white">
                      {dateKey.slice(-2)}
                    </p>
                    {plan ? (
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700 sm:px-2 sm:py-1 sm:text-[10px] dark:bg-white/10 dark:text-slate-200">
                        {completion}%
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-1">
                    <p className="hidden line-clamp-2 text-xs leading-5 text-slate-500 sm:block dark:text-slate-400">
                      {plan?.workoutAssignment?.title ?? "Plan available on open"}
                    </p>
                    <p className="text-[10px] leading-4 text-slate-400 sm:text-[11px] dark:text-slate-500">
                      {plan ? `${plan.mealAssignments.length} meals` : "Not generated yet"}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
