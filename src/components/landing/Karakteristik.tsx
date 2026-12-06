import Image from "next/image";
import { stats } from "@/lib/constants";

export function Karakteristik() {
  return (
    <section
      id="karakteristik"
      className="scroll-mt-[70px] px-6 py-10"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        <h2 className="text-[28px] font-extrabold tracking-tight text-navy sm:text-[32px]">
          Gambaran Umum Wilayah
        </h2>
        <p className="mt-2 text-[15px] text-black">
          Data dasar kewilayahan sebagai konteks perencanaan layanan di
          tiap dusun dan RT.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white p-6 text-center shadow-sm sm:p-8"
            >
              <p className="text-2xl font-extrabold text-brand sm:text-[28px]">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-black">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid items-center gap-8 rounded-3xl bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h3 className="text-2xl font-extrabold leading-snug text-navy">
              Posisi Geostrategis di Kecamatan Sekampung
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-black">
              Kecamatan Sekampung merupakan wilayah pedesaan di Kabupaten
              Lampung Timur yang memiliki lingkungan masyarakat yang aktif
              dan beragam. Wilayahnya didominasi oleh permukiman, lahan
              pertanian, dan perkebunan yang menjadi bagian dari kehidupan
              serta perekonomian masyarakat. Berbagai potensi wilayah dan
              aktivitas masyarakat menjadi bagian penting dalam mendukung
              perkembangan Kecamatan Sekampung.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-black">
              <span className="rounded-lg bg-[#F1F3F6] px-3 py-1.5">
                Ketinggian: 25–55 mdpl
              </span>
              <span className="rounded-lg bg-[#F1F3F6] px-3 py-1.5">
                Curah Hujan: 1.850–1.950 mm/th
              </span>
              <span className="rounded-lg bg-[#F1F3F6] px-3 py-1.5">
                Suhu Rata-rata: 26°C - 28°C
              </span>
            </div>
          </div>
          <div className="flex items-center justify-center lg:justify-end">
            <Image
              src="/peta.png"
              alt="Peta Kecamatan Sekampung"
              width={380}
              height={220}
              className="h-[220px] w-[380px] max-w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
