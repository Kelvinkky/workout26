import { notFound } from "next/navigation";

import { DayPlan } from "@/components/day-plan";
import { requireUser } from "@/lib/auth/session";
import { getPlanByDate } from "@/lib/planner/queries";

export default async function DayDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const user = await requireUser();
  const plan = await getPlanByDate(user.id, date);

  if (!plan) {
    notFound();
  }

  return <DayPlan plan={plan} heading="Daily detail" />;
}
