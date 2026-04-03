import { Card } from "@/components/card";
import { SectionHeader } from "@/components/section-header";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.18),_transparent_40%),linear-gradient(180deg,_#f8fafc_0%,_#eef4f8_52%,_#f3f6f8_100%)] px-4 py-10 dark:bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.8),_transparent_35%),linear-gradient(180deg,_#020617_0%,_#0f172a_60%,_#111827_100%)]">
      <div className="mx-auto max-w-4xl space-y-6">
        <Card>
          <SectionHeader eyebrow="Privacy" title="What Northline stores" />
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
            <p>Northline stores only the data needed to generate and track your private daily plan.</p>
            <p>That includes your profile, preferences, generated plans, completion states, workout logs, shopping states, progress logs, and notes.</p>
            <p>No analytics, ad SDKs, social feeds, or tracking SDKs are enabled by default.</p>
          </div>
        </Card>

        <Card>
          <SectionHeader eyebrow="Storage" title="Local first" />
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
            <p>In local mode, the app stores data in your private Postgres database.</p>
            <p>If you deploy later, your data will move to the configured database provider and the same private auth rules still apply.</p>
            <p>Secrets such as auth and cron tokens are expected in environment variables, not in source files.</p>
          </div>
        </Card>

        <Card>
          <SectionHeader eyebrow="Control" title="Export and delete" />
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
            <p>You can export your data from the Settings page or via the export endpoint.</p>
            <p>You can also delete your data from the Settings page, which clears user-generated records and rebuilds a clean baseline.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
