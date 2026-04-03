import { LockKeyhole } from "lucide-react";

import { authenticateAction } from "@/app/actions";
import { Card } from "@/components/card";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.18),_transparent_40%),linear-gradient(180deg,_#f8fafc_0%,_#eef4f8_52%,_#f3f6f8_100%)] px-4 py-12 dark:bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.8),_transparent_35%),linear-gradient(180deg,_#020617_0%,_#0f172a_60%,_#111827_100%)]">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-5xl items-center">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-slate-400 dark:text-slate-500">
              Northline
            </p>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              Daily meals, training, groceries, and progress in one calm private planner.
            </h1>
            <p className="max-w-xl text-base leading-8 text-slate-500 dark:text-slate-400">
              Local-first, single-user, installable, and built around sustainable routines rather than noisy fitness app features.
            </p>
          </div>

          <Card className="mx-auto w-full max-w-md p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-950 p-3 text-white dark:bg-white dark:text-slate-950">
                <LockKeyhole className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight">Private sign-in</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Single-user access only
                </p>
              </div>
            </div>

            <form action={authenticateAction} className="mt-8 space-y-4">
              <input type="hidden" name="callbackUrl" value={params.callbackUrl ?? "/today"} />

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  defaultValue="kelvin@local.test"
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Password
                </label>
                <input
                  name="password"
                  type="password"
                  defaultValue="wellness"
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                Enter Northline
              </button>
            </form>

            <div className="mt-6 rounded-3xl bg-slate-50 p-4 text-sm leading-7 text-slate-500 dark:bg-white/6 dark:text-slate-400">
              Local demo account is prefilled for plug-and-play setup. Change the credentials in your env file before deploying.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
