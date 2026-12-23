"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { dateWib, notifyDataChanged, statusLabels } from "@/lib/client-api";
import { Dropdown, statusOptions } from "@/components/ui/Dropdown";
import ReportDetail from "./ReportDetail";
import { LoadError } from "@/components/ui/LoadError";
import { btn, Card, EmptyState, field, Icon, PageHeader, Skeleton, StatusBadge } from "./ui";

type Report = { id: string; reportNumber: string; title: string; status: string; location: string; createdAt: string; category: { id: string; name: string } };
type List = { data: Report[]; pagination: { page: number; total: number; pages: number } };
const PAGE_SIZE = 10;
const filterField = "w-full sm:w-48";

export default function Laporan() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialStatus = searchParams.get("status") ?? "";
  const [search, setSearch] = useState(""); const [query, setQuery] = useState("");
  const [status, setStatus] = useState(initialStatus in statusLabels ? initialStatus : "");
  const [category, setCategory] = useState(""); const [sort, setSort] = useState("newest"); const [page, setPage] = useState(1);
  const selected = searchParams.get("detail") ?? undefined;

  const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort, ...(query ? { q: query } : {}), ...(status ? { status } : {}), ...(category ? { categoryId: category } : {}) });
  const { data, error } = useApi<List>(`/api/reports?${params}`);
  const categories = useApi<{ data: { id: string; name: string }[] }>("/api/categories");
  const filtered = !!(query || status || category);

  // Detail laporan disimpan di URL (?detail=id) agar bisa dibuka dari dashboard dan tombol Back.
  function openDetail(id?: string) {
    const next = new URLSearchParams(searchParams);
    if (id) next.set("detail", id); else next.delete("detail");
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  }
  function resetFilters() { setSearch(""); setQuery(""); setStatus(""); setCategory(""); setSort("newest"); setPage(1); }

  return <>
    <PageHeader title="Laporan Warga" description="Verifikasi, tindak lanjuti, dan tanggapi laporan dari masyarakat."
      actions={<>
        <button type="button" className={btn.secondary} onClick={notifyDataChanged}><Icon name="refresh" className="h-4 w-4" />Perbarui</button>
        <a href="/api/reports/export" download="rekap-laporan.csv" className={btn.primary}><Icon name="download" className="h-4 w-4" />Unduh rekap CSV</a>
      </>} />

    <Card>
      <form className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4" onSubmit={e => { e.preventDefault(); setQuery(search.trim()); setPage(1); }}>
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Cari laporan</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nomor, judul, atau lokasi…" maxLength={200} className={`${field.replace("mt-1.5 ", "")} pl-9`} />
        </label>
        <Dropdown ariaLabel="Filter status" prefix="Status" value={status} onChange={v => { setStatus(v); setPage(1); }} options={statusOptions(statusLabels)} className={filterField} />
        <Dropdown ariaLabel="Filter kategori" prefix="Kategori" value={category} onChange={v => { setCategory(v); setPage(1); }} className={filterField}
          options={[{ value: "", label: "Semua kategori" }, ...(categories.data?.data.map(c => ({ value: c.id, label: c.name })) ?? [])]} />
        <Dropdown ariaLabel="Urutan laporan" prefix="Urutan" value={sort} onChange={v => { setSort(v); setPage(1); }} className={filterField}
          options={[{ value: "newest", label: "Terbaru" }, { value: "oldest", label: "Terlama" }]} />
        <button className={btn.primary}>Cari</button>
        {filtered && <button type="button" onClick={resetFilters} className={btn.ghost}>Reset</button>}
      </form>

      {error && <div className="p-4"><LoadError>{error}</LoadError></div>}
      {!data && !error && <div className="space-y-3 p-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-14" />)}</div>}
      {data?.data.length === 0 && <EmptyState icon="search" title={filtered ? "Tidak ada laporan yang cocok" : "Belum ada laporan"}>
        {filtered ? <button type="button" onClick={resetFilters} className={btn.ghost}>Hapus filter</button> : "Laporan dari warga akan muncul di sini."}
      </EmptyState>}

      {!!data?.data.length && <div className="relative overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-3 py-3 font-semibold">Laporan</th><th className="px-3 py-3 font-semibold">Kategori</th><th className="hidden px-3 py-3 font-semibold xl:table-cell">Lokasi</th><th className="px-3 py-3 font-semibold">Status</th><th className="px-3 py-3"><span className="sr-only">Tindakan</span></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.data.map(r => <tr key={r.id} onClick={() => openDetail(r.id)} className={`cursor-pointer transition hover:bg-blue-50/40 ${selected === r.id ? "bg-blue-50/60" : ""}`}>
              <td className="max-w-[340px] px-3 py-3.5"><p className="truncate font-semibold text-slate-800">{r.title}</p><p className="mt-0.5 text-xs text-slate-500">{r.reportNumber} · {dateWib(r.createdAt)}</p></td>
              <td className="px-3 py-3.5 text-slate-600">{r.category.name}</td>
              <td className="hidden max-w-[200px] truncate px-3 py-3.5 text-slate-600 xl:table-cell">{r.location}</td>
              <td className="px-3 py-3.5"><StatusBadge status={r.status} /></td>
              <td className="px-3 py-3.5 text-right"><button type="button" onClick={e => { e.stopPropagation(); openDetail(r.id); }} aria-label={`Detail ${r.title}`} className={btn.ghost}>Detail<Icon name="chevronRight" className="h-4 w-4" /></button></td>
            </tr>)}
          </tbody>
        </table>
      </div>}

      {data && data.pagination.total > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
        <p>Menampilkan {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.pagination.total)} dari {data.pagination.total} laporan</p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage(n => n - 1)} className={btn.secondary} aria-label="Halaman sebelumnya"><Icon name="chevronLeft" className="h-4 w-4" /></button>
          <span className="px-2 font-medium text-slate-700">{page} / {Math.max(1, data.pagination.pages)}</span>
          <button type="button" disabled={page >= data.pagination.pages} onClick={() => setPage(n => n + 1)} className={btn.secondary} aria-label="Halaman berikutnya"><Icon name="chevronRight" className="h-4 w-4" /></button>
        </div>
      </div>}
    </Card>

    {selected && <ReportDetail key={selected} id={selected} close={() => openDetail()} />}
  </>;
}
