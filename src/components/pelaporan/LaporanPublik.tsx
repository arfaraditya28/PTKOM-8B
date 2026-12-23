"use client";
import { useState } from "react";
import { Dropdown, statusOptions } from "@/components/ui/Dropdown";
import { LoadError } from "@/components/ui/LoadError";
import { useApi } from "@/hooks/useApi";
import { statusLabels, dateWib, buttonStyle } from "@/lib/client-api";
type List = { data: { reportNumber: string; publicTitle: string; publicSummary: string; status: string; createdAt: string; category: { name: string } }[]; pagination: { total: number; pages: number } };

/** `embedded`: ditempatkan di bawah konten lain, sehingga judulnya turun satu tingkat. */
export default function LaporanPublik({ embedded = false }: { embedded?: boolean }) {
  const Title = embedded ? "h2" : "h1"; const ItemTitle = embedded ? "h3" : "h2";
  const [page, setPage] = useState(1); const [status, setStatus] = useState("");
  const { data, error } = useApi<List>(`/api/public/reports?page=${page}&limit=10${status ? `&status=${status}` : ""}`);
  return <div className="bg-[#F1F1F1] px-6 py-10">
    <section className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10">
      <Title className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Laporan Publik Warga</Title>
      <p className="mt-2 text-slate-600">Laporan yang telah diperiksa dan dipublikasikan admin. Identitas pelapor dan bukti tidak ditampilkan.</p>

      <div className="mt-6 flex flex-col gap-2 sm:w-80">
        <span className="text-sm font-bold text-navy">Filter status</span>
        <Dropdown id="statusFilter" ariaLabel="Filter status laporan" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={statusOptions(statusLabels)} />
      </div>

      {error && <LoadError className="mt-4">{error}</LoadError>}
      {!data && !error && <p role="status" className="mt-4">Memuat laporan...</p>}
      {data?.data.length === 0 && <p className="mt-6 text-slate-500">Belum ada laporan publik untuk pilihan ini.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">{data?.data.map(r => <article key={r.reportNumber} className="rounded-xl border border-slate-200 p-5"><div className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-semibold text-slate-600">{r.reportNumber}</span><span className="rounded-full bg-muted px-3 py-1 font-semibold text-navy">{statusLabels[r.status]}</span></div><p className="mt-2 text-xs text-slate-500">{r.category.name} · {dateWib(r.createdAt)}</p><ItemTitle className="mt-3 break-words text-lg font-bold">{r.publicTitle}</ItemTitle><p className="mt-2 whitespace-pre-wrap break-words text-sm">{r.publicSummary}</p></article>)}</div>
      {data && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm"><p>{data.pagination.total} laporan · Halaman {page} dari {Math.max(1, data.pagination.pages)}</p><div className="flex gap-3"><button type="button" className={buttonStyle} disabled={page <= 1} onClick={() => setPage(n => n - 1)}>Sebelumnya</button><button type="button" className={buttonStyle} disabled={page >= data.pagination.pages} onClick={() => setPage(n => n + 1)}>Selanjutnya</button></div></div>}
    </section>
  </div>;
}
