import { requirePageUser } from "@/lib/page-auth";
import { CategoryManager } from "@/components/admin/Management";

export default async function AdminCategoriesPage() {
  await requirePageUser(true);
  return <CategoryManager />;
}
