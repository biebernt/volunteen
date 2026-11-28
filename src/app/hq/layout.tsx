import { requireAdmin } from "@/lib/auth";
import { Shell } from "@/components/Shell";

export const dynamic = "force-dynamic";

export default async function HqLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <Shell variant="hq" subtitle="Control centre">
      {children}
    </Shell>
  );
}
