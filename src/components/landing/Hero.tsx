import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="flex min-h-[calc(100svh-88px)] items-center justify-center px-6 pb-16 pt-10 text-center">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center">
        <Image
          src="/logo-sekampung.png"
          alt="Logo Kecamatan Sekampung"
          width={120}
          height={140}
          className="h-28 w-auto sm:h-32"
          priority
        />
        <p className="mt-8 text-sm font-semibold text-brand">
          Pemerintah Kabupaten Lampung Timur
        </p>
        <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-[1.15] tracking-tight text-navy sm:text-5xl">
          Portal Resmi Pemerintahan Kecamatan Sekampung
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
          Sampaikan laporan, pengaduan, dan aspirasi langsung kepada petugas
          kecamatan, lalu pantau tindak lanjutnya dengan kode tracking.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/pelaporan"
            className="inline-flex items-center rounded-lg bg-navy px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Buat Pengaduan
          </Link>
          <Link
            href="/tracking"
            className="inline-flex items-center rounded-lg border-2 border-navy px-7 py-3 text-sm font-bold text-navy transition-colors hover:bg-navy hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Lacak Laporan
          </Link>
        </div>
      </div>
    </section>
  );
}
