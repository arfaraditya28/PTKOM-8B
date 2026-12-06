import { requirePageUser } from "@/lib/page-auth";
import { SessionProvider } from "@/components/admin/Session";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  return <SessionProvider user={user}><AdminShell>{children}</AdminShell></SessionProvider>;
}
