import type { Metadata } from "next";
import { requirePageUser } from "@/lib/page-auth";
import { ServiceManager } from "@/components/admin/Management";

export const metadata: Metadata = { title: "Layanan Publik" };

export default async function AdminServicesPage() {
  await requirePageUser(true);
  return <ServiceManager />;
}
