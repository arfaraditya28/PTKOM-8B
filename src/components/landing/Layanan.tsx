import Link from "next/link";
import { fiturLaporan } from "@/lib/constants";
import PublicServices from "./PublicServices";

export function Layanan() {
  return (
    <section id="layanan" className="scroll-mt-[70px] px-6 pb-20 pt-10">
      <div className="mx-auto w-full max-w-[1280px]">
        <h2 className="text-[28px] font-extrabold tracking-tight text-navy sm:text-[32px]">
          Layanan Warga
        </h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-black">
          Penyaluran pengaduan dan aspirasi warga secara langsung,
          transparan, dan dapat dipantau sampai selesai.
        </p>

        <div className="mt-8 grid gap-8 rounded-3xl bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1fr_minmax(0,460px)]">
          <div className="flex flex-col">
            <h3 className="text-2xl font-extrabold text-navy">
              Laporan Masyarakat &amp; Aspirasi
            </h3>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-700">
              Sampaikan pengaduan, kritik konstruktif, aspirasi pembangunan,
              atau permintaan informasi langsung kepada Camat dan petugas
              terkait.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
              <Link
                href="/pelaporan"
                className="inline-flex items-center rounded-lg bg-brand px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Sampaikan Laporan
              </Link>
              <Link
                href="/laporan-publik"
                className="inline-flex items-center rounded-lg px-4 py-3.5 text-sm font-bold text-brand underline-offset-4 transition-colors hover:bg-muted hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Lihat laporan publik
              </Link>
            </div>
          </div>

          <dl className="divide-y divide-slate-200 rounded-2xl bg-muted px-5">
            {fiturLaporan.map((fitur) => (
              <div key={fitur.label} className="py-4">
                <dt className="text-sm font-bold text-navy">{fitur.label}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-700">
                  {fitur.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <PublicServices />
      </div>
    </section>
  );
}
