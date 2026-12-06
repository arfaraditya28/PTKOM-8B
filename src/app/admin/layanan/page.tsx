import { requirePageUser } from "@/lib/page-auth";
import { ServiceManager } from "@/components/admin/Management";

export default async function AdminServicesPage() {
  await requirePageUser(true);
  return <ServiceManager />;
}
