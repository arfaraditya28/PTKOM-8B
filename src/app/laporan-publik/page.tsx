import LaporanPublik from "@/components/pelaporan/LaporanPublik";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export default function PublicReportsPage() {
  return <>
    <SiteHeader />
    <LaporanPublik />
    <Footer />
  </>;
}
