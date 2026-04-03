import { addProgressLogAction } from "@/app/actions";
import { Card } from "@/components/card";
import { LineChart } from "@/components/line-chart";
import { SectionHeader } from "@/components/section-header";
import { friendlyDate, todayKey } from "@/lib/date";
import { requireUser } from "@/lib/auth/session";
import { getProgressData } from "@/lib/planner/queries";

export default async function ProgressPage() {
  const user = await requireUser();
  const { progressLogs, workouts } = await getProgressData(user.id);

  return (
    <div className="space-y-6">
      <Card>
        <SectionHeader eyebrow="Progress" title="Body and consistency trends" />
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
          Simple signals only: body weight, waist, energy, and recent workout history.
        </p>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionHeader eyebrow="Weight" title="Body weight trend" />
          <div className="mt-5">
            <LineChart
              unit="kg"
              points={progressLogs
                .filter((item) => item.weightKg !== null)
                .map((item) => ({
                  label: friendlyDate(item.loggedOn),
                  value: item.weightKg ?? 0,
                }))}
            />
          </div>
        </Card>

        <Card>
          <SectionHeader eyebrow="Waist" title="Waist trend" />
          <div className="mt-5">
            <LineChart
              unit="cm"
              points={progressLogs
                .filter((item) => item.waistCm !== null)
                .map((item) => ({
                  label: friendlyDate(item.loggedOn),
                  value: item.waistCm ?? 0,
                }))}
            />
          </div>
        </Card>
      </div>

      <Card>
        <SectionHeader eyebrow="Log entry" title="Add today's progress" />
        <form action={addProgressLogAction} className="mt-5 grid gap-3 lg:grid-cols-[0.8fr_0.7fr_0.7fr_0.7fr_1.4fr_auto]">
          <input
            type="date"
            name="loggedOn"
            defaultValue={todayKey()}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            type="number"
            name="weightKg"
            step="0.1"
            placeholder="Weight kg"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            type="number"
            name="waistCm"
            step="0.1"
            placeholder="Waist cm"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            type="number"
            name="energyScore"
            min="1"
            max="10"
            placeholder="Energy 1-10"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            type="text"
            name="notesMarkdown"
            placeholder="Short note"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <button
            type="submit"
            className="rounded-full bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            Save
          </button>
        </form>
      </Card>

      <Card>
        <SectionHeader eyebrow="History" title="Recent workouts" />
        <div className="mt-5 space-y-3">
          {workouts.map((workout) => (
            <div
              key={workout.id}
              className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10"
            >
              <p className="font-medium">{workout.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {workout.dailyPlan.planDate} · {workout.exercises.length} exercises ·{" "}
                {workout.isCompleted ? "completed" : "in progress"}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
