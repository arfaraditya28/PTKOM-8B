
"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type KategoriAduanProps = {
  totalAduan: string | number;
  categories: { categoryId: string; categoryName: string; count: number }[];
};

export default function KategoriAduan({
  totalAduan, categories,
}: KategoriAduanProps) {

  const colors = ["#1960A3", "#2FB257", "#F59E0B", "#A855F7", "#EF4444", "#0EA5E9", "#0F3460"];
  // Urutkan dari terbanyak; kategori kosong tidak digambar di diagram.
  const dataKategori = [...categories].sort((a, b) => b.count - a.count)
    .map((c, i) => ({ nama: c.categoryName, jumlah: c.count, warna: colors[i % colors.length] }));
  const terisi = dataKategori.filter(k => k.jumlah > 0);
  return (
    <section className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#082B52]">
            Kategori Aduan
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Sebaran sektor permasalahan
          </p>
        </div>

      </div>

      {/* Diagram lingkaran */}
      {terisi.length === 0 ? <p className="grid h-[220px] place-items-center rounded-xl bg-slate-50 text-sm text-slate-500">Belum ada laporan untuk ditampilkan.</p> :
      <div className="relative h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
                isAnimationActive={false}
                data={terisi}
                dataKey="jumlah"
                nameKey="nama"
                cx="50%"
                cy="50%"
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={2}
                stroke="none"
            >
                {terisi.map((kategori) => (
                <Cell
                    key={kategori.nama}
                    fill={kategori.warna}
                />
                ))}
            </Pie>

            <Tooltip
                formatter={(value, name) => [`${value} laporan`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800">{totalAduan}</span>
          <span className="text-[11px] text-slate-500">TOTAL LAPORAN</span>
        </div>
      </div>}

      {/* Keterangan warna */}
      <div className="mt-4 space-y-3">
        {dataKategori.map((kategori) => (
          <div
            key={kategori.nama}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: kategori.warna }}
              />
              <span className="truncate text-sm text-slate-600">
                {kategori.nama}
              </span>
            </div>

            <span className="shrink-0 text-sm font-semibold text-slate-700">
              {kategori.jumlah}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
