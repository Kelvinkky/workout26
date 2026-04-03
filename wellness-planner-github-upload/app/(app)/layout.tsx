import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth/session";
import { ensureAppDataForUser } from "@/lib/planner/service";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  await ensureAppDataForUser(user.id);

  return <AppShell>{children}</AppShell>;
}
