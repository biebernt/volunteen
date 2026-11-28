import { requireMember } from "@/lib/auth";
import { Shell } from "@/components/Shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireMember();
  return <Shell variant="member">{children}</Shell>;
}
