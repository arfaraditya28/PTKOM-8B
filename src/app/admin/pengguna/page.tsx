import { requirePageUser } from "@/lib/page-auth";
import { UserManager } from "@/components/admin/Management";

export default async function AdminUsersPage() {
  await requirePageUser(true);
  return <UserManager />;
}
