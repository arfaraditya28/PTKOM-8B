import type { Metadata } from "next";
import LaporanPublik from "@/components/pelaporan/LaporanPublik";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = { title: "Laporan Publik Warga" };

export default function PublicReportsPage() {
  return <>
    <SiteHeader />
    <main id="konten"><LaporanPublik /></main>
    <Footer />
  </>;
}
