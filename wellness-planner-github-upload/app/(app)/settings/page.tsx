import Link from "next/link";

import { deleteMyDataAction, updateSettingsAction } from "@/app/actions";
import { Card } from "@/components/card";
import { ReminderSettings } from "@/components/reminder-settings";
import { SectionHeader } from "@/components/section-header";
import { requireUser } from "@/lib/auth/session";
import { getSettingsData } from "@/lib/planner/queries";

export default async function SettingsPage() {
  const user = await requireUser();
  const data = await getSettingsData(user.id);

  return (
    <div className="space-y-6">
      <Card>
        <SectionHeader eyebrow="Settings" title="Profile and planner preferences" />
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
          Keep the planner simple and sustainable. Privacy controls stay on by default.
        </p>
      </Card>

      <Card>
        <SectionHeader eyebrow="Profile" title={data?.name ?? "Kelvin"} detail={data?.email ?? ""} />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">Timezone</p>
            <p className="mt-2 font-medium">{data?.profile?.timezone}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">Location</p>
            <p className="mt-2 font-medium">{data?.profile?.location}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">Weight</p>
            <p className="mt-2 font-medium">{data?.profile?.weightKg} kg</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">Cardio cap</p>
            <p className="mt-2 font-medium">{data?.profile?.cardioHrCap} bpm</p>
          </div>
        </div>
      </Card>

      <Card>
        <SectionHeader eyebrow="Planner" title="Preference editor" />
        <form action={updateSettingsAction} className="mt-5 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Food preferences
              </span>
              <textarea
                name="foodPreferences"
                rows={6}
                defaultValue={((data?.preferences?.foodPreferences as string[]) ?? []).join("\n")}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Dislikes</span>
              <textarea
                name="dislikes"
                rows={6}
                defaultValue={((data?.preferences?.dislikes as string[]) ?? []).join("\n")}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
              />
            </label>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Workout preferences
              </span>
              <textarea
                name="workoutPreferences"
                rows={6}
                defaultValue={((data?.preferences?.workoutPreferences as string[]) ?? []).join("\n")}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Pantry staples</span>
              <textarea
                name="pantryStaples"
                rows={6}
                defaultValue={((data?.preferences?.pantryStaples as string[]) ?? []).join("\n")}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-[0.5fr_auto] sm:items-end">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Hydration target (L)
              </span>
              <input
                type="number"
                step="0.1"
                name="hydrationTargetLiters"
                defaultValue={data?.profile?.hydrationTargetLiters ?? 2.6}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
              />
            </label>
            <button
              type="submit"
              className="rounded-full bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
            >
              Save preferences
            </button>
          </div>
        </form>
      </Card>

      <Card>
        <SectionHeader eyebrow="Reminders" title="Phone notifications" />
        <div className="mt-5">
          <ReminderSettings
            enabled={data?.preferences?.reminderEnabled ?? false}
            reminderTime={data?.preferences?.reminderTime ?? "05:10"}
            hasSubscription={(data?.pushSubscriptions.length ?? 0) > 0}
          />
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionHeader eyebrow="Privacy" title="Data controls" />
          <div className="mt-5 space-y-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
            <p>No analytics, ad SDKs, or tracking SDKs are enabled.</p>
            <p>All protected routes require authorization and secrets stay in environment variables.</p>
            <Link
              href="/privacy"
              className="inline-flex rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Read privacy page
            </Link>
            <a
              href="/api/export"
              className="inline-flex rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Export my data
            </a>
          </div>
        </Card>

        <Card>
          <SectionHeader eyebrow="Reset" title="Delete my data" />
          <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-slate-400">
            This clears user-generated plans, shopping state, notes, and progress logs, then rebuilds the baseline planner state.
          </p>
          <form action={deleteMyDataAction} className="mt-5">
            <button
              type="submit"
              className="rounded-full border border-rose-200 px-4 py-3 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-400/20 dark:text-rose-300 dark:hover:bg-rose-400/10"
            >
              Delete my data
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
