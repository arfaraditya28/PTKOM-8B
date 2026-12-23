import type { Metadata } from "next";
import { requirePageUser } from "@/lib/page-auth";
import { CategoryManager } from "@/components/admin/Management";

export const metadata: Metadata = { title: "Kategori Laporan" };

export default async function AdminCategoriesPage() {
  await requirePageUser(true);
  return <CategoryManager />;
}
