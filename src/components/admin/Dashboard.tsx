"use client";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import { dateWib, notifyDataChanged } from "@/lib/client-api";
import { useSession } from "./Session";
import Statistik from "./Statistik";
import KategoriAduan from "./KategoriAduan";
import { LoadError } from "@/components/ui/LoadError";
import { btn, Card, EmptyState, Icon, PageHeader, Skeleton, StatusBadge, type IconName } from "./ui";

export type Statistics = {
  total: number; byStatus: Record<string, number>;
  byCategory: { categoryId: string; categoryName: string; count: number }[];
  weekly: { label: string; masuk: number; selesai: number }[];
  monthly: { label: string; masuk: number; selesai: number }[];
  year: number;
};
type RecentReport = { id: string; reportNumber: string; title: string; status: string; createdAt: string; category: { name: string } };

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date()));
  return hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
}

export default function Dashboard() {
  const user = useSession();
  const { data, error } = useApi<{ data: Statistics }>("/api/reports/statistics");
  const recent = useApi<{ data: RecentReport[] }>("/api/reports?limit=5&sort=newest");
  const stats = data?.data;

  const cards: { label: string; value?: number; icon: IconName; tone: string; href: string }[] = [
    { label: "Total laporan", value: stats?.total, icon: "file", tone: "bg-blue-50 text-[#1960A3]", href: "/admin/laporan" },
    { label: "Menunggu verifikasi", value: stats?.byStatus.DIAJUKAN, icon: "clock", tone: "bg-amber-50 text-amber-700", href: "/admin/laporan?status=DIAJUKAN" },
    { label: "Dalam tindak lanjut", value: stats && stats.byStatus.DIVERIFIKASI + stats.byStatus.DIPROSES, icon: "activity", tone: "bg-indigo-50 text-indigo-700", href: "/admin/laporan" },
    { label: "Selesai", value: stats?.byStatus.SELESAI, icon: "check", tone: "bg-emerald-50 text-emerald-700", href: "/admin/laporan?status=SELESAI" },
    { label: "Ditolak", value: stats?.byStatus.DITOLAK, icon: "alert", tone: "bg-rose-50 text-rose-700", href: "/admin/laporan?status=DITOLAK" },
  ];

  return <>
    <PageHeader
      title={`${greeting()}, ${user.name || user.username}`}
      description="Ringkasan laporan dan aspirasi warga Kecamatan Sekampung."
      actions={<>
        <button type="button" className={btn.secondary} onClick={notifyDataChanged}><Icon name="refresh" className="h-4 w-4" />Perbarui</button>
        <a href="/api/reports/export" download="rekap-laporan.csv" className={btn.primary}><Icon name="download" className="h-4 w-4" />Unduh rekap CSV</a>
      </>}
    />

    {error && <LoadError>{error}</LoadError>}

    <section className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5" aria-label="Ringkasan status laporan">
      {cards.map((card, index) => <Link key={card.label} href={card.href} className={`group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-5 ${index === 0 ? "col-span-2 md:col-span-1" : ""}`}>
        <span className={`inline-flex rounded-xl p-2.5 ${card.tone}`}><Icon name={card.icon} /></span>
        {card.value === undefined ? (error ? <p className="mt-3 text-sm font-semibold text-slate-600">Gagal dimuat</p> : <Skeleton className="mt-3 h-8 w-16" />) : <p className="mt-3 text-2xl font-bold text-slate-800 sm:text-3xl">{card.value}</p>}
        <p className="mt-1 text-sm text-slate-500 group-hover:text-slate-700">{card.label}</p>
      </Link>)}
    </section>

    {stats ? <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <Statistik weekly={stats.weekly} monthly={stats.monthly} year={stats.year} />
      <KategoriAduan totalAduan={stats.total} categories={stats.byCategory} />
    </div> : !error && <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]"><Skeleton className="h-[420px]" /><Skeleton className="h-[420px]" /></div>}

    <Card title="Laporan terbaru" description="Lima laporan yang paling baru masuk."
      actions={<Link href="/admin/laporan" className={btn.ghost}>Lihat semua<Icon name="chevronRight" className="h-4 w-4" /></Link>}>
      {recent.error && <div className="p-5"><LoadError>{recent.error}</LoadError></div>}
      {!recent.data && !recent.error && <div className="space-y-3 p-5">{[0, 1, 2].map(i => <Skeleton key={i} className="h-12" />)}</div>}
      {recent.data?.data.length === 0 && <EmptyState title="Belum ada laporan">Laporan dari warga akan muncul di sini.</EmptyState>}
      {!!recent.data?.data.length && <ul className="divide-y divide-slate-100">
        {recent.data.data.map(report => <li key={report.id}>
          <Link href={`/admin/laporan?detail=${report.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 transition hover:bg-slate-50">
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-slate-800">{report.title}</span>
              <span className="block text-xs text-slate-500">{report.reportNumber} · {report.category.name} · {dateWib(report.createdAt)}</span></span>
            <StatusBadge status={report.status} />
          </Link>
        </li>)}
      </ul>}
    </Card>
  </>;
}
