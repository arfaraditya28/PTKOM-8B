import Pelaporan from "@/components/pelaporan/Pelaporan";
import LaporanPublik from "@/components/pelaporan/LaporanPublik";
import { Footer } from "@/components/layout/Footer";

export default function PelaporanPage() {
  return (
    <>
      <Pelaporan />
      <LaporanPublik />
      <Footer />
    </>
  );
}
