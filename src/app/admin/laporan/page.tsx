import type { Metadata } from "next";
import { Suspense } from "react";
import Laporan from "@/components/admin/Laporan";

export const metadata: Metadata = { title: "Laporan Warga" };

export default function AdminReportsPage() {
  return <Suspense><Laporan /></Suspense>;
}
