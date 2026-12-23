"use client";
import { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { requestJson, statusLabels, dateWib, buttonStyle, inputStyle } from "@/lib/client-api";

type Tracking = { reportNumber: string; status: string; response: string | null; detail: {
  title: string; category: { name: string }; createdAt: string;
  comments: { message: string; createdAt: string }[];
  statusHistories: { status: string; createdAt: string }[];
} };
export default function TrackingPage() {
  const [code, setCode] = useState(""); const [data, setData] = useState<Tracking>();
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function track(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setData(undefined);
    try { setData(await requestJson<Tracking>(`/api/tracking/${encodeURIComponent(code.trim())}`)); }
    catch (e) { setError(e instanceof Error ? e.message : "Tracking gagal."); }
    finally { setBusy(false); }
  }
  return <>
    <SiteHeader />
    <main id="konten" className="min-h-[70vh] bg-surface px-6 py-10">
      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Lacak Laporan</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">Masukkan kode tracking yang Anda terima setelah mengirim laporan.</p>
        <form onSubmit={track} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-sm font-bold text-navy">Kode tracking
            <input value={code} onChange={e => setCode(e.target.value)} required maxLength={100} autoComplete="off" placeholder="TRK-..." className={inputStyle} />
          </label>
          <button type="submit" disabled={busy} className={buttonStyle}>{busy ? "Mencari..." : "Lacak"}</button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {data && <article className="mt-8 space-y-8 border-t border-slate-200 pt-6">
          <div>
            <p className="text-sm font-semibold text-brand">{data.reportNumber}</p>
            <h2 className="mt-1 break-words text-xl font-bold text-navy">{data.detail.title}</h2>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-muted px-3 py-1 font-semibold text-navy">{statusLabels[data.status]}</span>
              <span className="text-slate-600">{data.detail.category.name}</span>
            </p>
            <p className="mt-2 text-sm text-slate-500">Masuk: {dateWib(data.detail.createdAt)}</p>
          </div>
          <div>
            <h3 className="font-bold text-navy">Riwayat status</h3>
            <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4">
              {data.detail.statusHistories.map((row, i) => <li key={i} className="text-sm"><span className="font-semibold text-slate-800">{statusLabels[row.status]}</span><span className="block text-slate-500">{dateWib(row.createdAt)}</span></li>)}
            </ol>
          </div>
          <div>
            <h3 className="font-bold text-navy">Tanggapan petugas</h3>
            {data.detail.comments.length === 0 && <p className="mt-2 text-sm text-slate-500">Petugas belum memberi tanggapan. Periksa kembali kode ini nanti.</p>}
            <ul className="mt-3 space-y-3">{data.detail.comments.map((row, i) => <li key={i} className="rounded-lg bg-muted p-4"><p className="text-xs text-slate-600">{dateWib(row.createdAt)}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm">{row.message}</p></li>)}</ul>
          </div>
        </article>}
      </section>
    </main>
    <Footer />
  </>;
}
