import type { Metadata } from "next";
import { requirePageUser } from "@/lib/page-auth";
import { UserManager } from "@/components/admin/Management";

export const metadata: Metadata = { title: "Pengguna Internal" };

export default async function AdminUsersPage() {
  await requirePageUser(true);
  return <UserManager />;
}
