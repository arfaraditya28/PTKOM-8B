import type { Metadata } from "next";
import Pelaporan from "@/components/pelaporan/Pelaporan";
import LaporanPublik from "@/components/pelaporan/LaporanPublik";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = { title: "Sampaikan Laporan" };

export default function PelaporanPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten">
        <Pelaporan />
        <LaporanPublik embedded />
      </main>
      <Footer />
    </>
  );
}
