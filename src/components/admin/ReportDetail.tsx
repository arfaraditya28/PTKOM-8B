"use client";
import { useState } from "react";
import type { ReportStatus } from "@prisma/client";
import { useApi } from "@/hooks/useApi";
import { requestJson, jsonOptions, notifyDataChanged, statusLabels, dateWib } from "@/lib/client-api";
import { MAX_ATTACHMENTS, MAX_FILE_SIZE, MAX_FILE_SIZE_MB } from "@/lib/constants";
import { transitions } from "@/lib/workflow";
import { useSession } from "./Session";
import { LoadError } from "@/components/ui/LoadError";
import { btn, Drawer, field, Icon, labelText, Skeleton, StatusBadge, Toast, type ToastMessage } from "./ui";

type Report = {
  id: string; reportNumber: string; title: string; description: string; location: string; agency: string | null;
  reporterName: string; reporterContact: string; incidentDate: string; createdAt: string; status: ReportStatus;
  isPublic: boolean; publicTitle: string | null; publicSummary: string | null;
  category: { name: string };
  attachments: { id: string; fileName: string; fileType: string; size: number | null }[];
  comments: { id: string; message: string; createdAt: string; user: { name: string } }[];
  statusHistories: { id: string; status: string; note: string | null; createdAt: string; user: { name: string } | null }[];
};

const steps: ReportStatus[] = ["DIAJUKAN", "DIVERIFIKASI", "DIPROSES", "SELESAI"];
// Label tombol aksi untuk setiap status tujuan.
const actionLabels: Record<ReportStatus, string> = { DIAJUKAN: "Ajukan", DIVERIFIKASI: "Verifikasi laporan", DIPROSES: "Mulai proses", SELESAI: "Tandai selesai", DITOLAK: "Tolak laporan" };

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return <section className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="mb-3 flex items-center justify-between gap-3"><h3 className="font-bold text-slate-800">{title}</h3>{aside}</div>{children}
  </section>;
}
function fileSize(bytes: number | null) {
  if (!bytes) return "";
  return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ReportDetail({ id, close }: { id: string; close: () => void }) {
  const user = useSession();
  const { data, error } = useApi<{ data: Report }>(`/api/reports/${id}`);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastMessage>();
  const [action, setAction] = useState<ReportStatus>();
  const report = data?.data;
  const next = report ? transitions[report.status] : [];
  const closed = next.length === 0;

  async function mutation(path: string, options: RequestInit, success: string) {
    setBusy(true); setToast(undefined);
    try { await requestJson(path, options); setToast({ text: success, ok: true }); notifyDataChanged(); return true; }
    catch (e) { setToast({ text: e instanceof Error ? e.message : "Permintaan gagal.", ok: false }); return false; }
    finally { setBusy(false); }
  }
  async function changeStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!action) return;
    const note = String(new FormData(event.currentTarget).get("note") ?? "").trim();
    if (await mutation(`/api/reports/${id}/status`, jsonOptions("PATCH", { status: action, ...(note ? { note } : {}) }), `Status diubah menjadi "${statusLabels[action]}".`)) setAction(undefined);
  }
  async function comment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget;
    if (await mutation(`/api/reports/${id}/comments`, jsonOptions("POST", { message: new FormData(form).get("message") }), "Tanggapan terkirim.")) form.reset();
  }
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget;
    const file = new FormData(form).get("file");
    if (file instanceof File && file.size > MAX_FILE_SIZE) { setToast({ text: `Ukuran file maksimal ${MAX_FILE_SIZE_MB} MB.`, ok: false }); return; }
    if (await mutation(`/api/reports/${id}/attachments`, { method: "POST", body: new FormData(form) }, "Bukti berhasil diunggah.")) form.reset();
  }
  async function visibility(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const isPublic = form.has("isPublic");
    await mutation(`/api/reports/${id}/visibility`, jsonOptions("PATCH", { isPublic, ...(isPublic ? { publicTitle: form.get("publicTitle"), publicSummary: form.get("publicSummary") } : {}) }),
      isPublic ? "Laporan ditampilkan di halaman publik." : "Laporan disembunyikan dari halaman publik.");
  }

  const currentStep = report ? steps.indexOf(report.status) : -1;

  return <Drawer open title={report?.title ?? "Detail laporan"} onClose={close}
    subtitle={report && <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500"><span className="font-medium text-[#1960A3]">{report.reportNumber}</span><StatusBadge status={report.status} /></div>}>
    {error && <LoadError>{error}</LoadError>}
    {!report && !error && <div className="space-y-4">{[0, 1, 2].map(i => <Skeleton key={i} className="h-32" />)}</div>}

    {report && <div className="space-y-4">
      {/* Alur status */}
      {report.status === "DITOLAK"
        ? <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">Laporan ditolak</p><p className="mt-0.5">{report.statusHistories.at(-1)?.note || "Tanpa catatan."}</p></div></div>
        : <ol className="grid grid-cols-4 gap-2" aria-label="Alur status laporan">
          {steps.map((step, index) => <li key={step} className="text-center">
            <span className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${index <= currentStep ? "bg-[#1960A3] text-white" : "bg-slate-200 text-slate-600"}`}>{index < currentStep ? <Icon name="check" className="h-4 w-4" /> : index + 1}</span>
            <span className={`mt-1.5 block text-xs ${index === currentStep ? "font-semibold text-slate-800" : "text-slate-500"}`}>{statusLabels[step]}</span>
          </li>)}
        </ol>}

      <Section title="Informasi laporan">
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{report.description}</p>
        <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
          {[["Kategori", report.category.name], ["Tanggal kejadian", new Date(report.incidentDate).toLocaleDateString("id-ID", { timeZone: "UTC", dateStyle: "long" })],
            ["Lokasi", report.location], ["Instansi tujuan", report.agency || "Tidak diisi"], ["Pelapor", report.reporterName], ["Kontak pelapor", report.reporterContact],
            ["Masuk", dateWib(report.createdAt)]].map(([label, value]) =>
            <div key={label}><dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-0.5 break-words text-slate-800">{value}</dd></div>)}
        </dl>
        <p className="mt-3 text-xs text-slate-500">Data pelapor bersifat internal dan tidak ditampilkan ke publik.</p>
      </Section>

      {!closed && <Section title="Tindak lanjut">
        <div className="flex flex-wrap gap-2">
          {next.map(status => <button key={status} type="button" disabled={busy} onClick={() => setAction(status)} aria-pressed={action === status}
            className={status === "DITOLAK" ? `${btn.secondary} ${action === status ? "border-rose-300 bg-rose-50 text-rose-700" : "text-rose-700"}` : action === status ? btn.primary : btn.secondary}>
            {actionLabels[status]}
          </button>)}
        </div>
        {action && <form onSubmit={changeStatus} className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4">
          <label className={labelText}>Catatan internal {action === "DITOLAK" ? <span className="text-rose-700">(wajib, alasan penolakan)</span> : <span className="text-slate-600">(opsional)</span>}
            <textarea name="note" rows={3} maxLength={500} required={action === "DITOLAK"} className={field} placeholder={action === "DITOLAK" ? "Contoh: laporan di luar wilayah Kecamatan Sekampung." : "Catatan untuk petugas lain."} />
          </label>
          <div className="flex gap-2">
            <button disabled={busy} className={action === "DITOLAK" ? `${btn.primary} bg-rose-700! hover:bg-rose-800!` : btn.primary}>{busy ? "Menyimpan…" : `Simpan: ${statusLabels[action]}`}</button>
            <button type="button" onClick={() => setAction(undefined)} className={btn.secondary}>Batal</button>
          </div>
        </form>}
      </Section>}

      <Section title="Tanggapan untuk warga" aside={<span className="text-xs text-slate-500">Terlihat oleh pemegang kode tracking</span>}>
        {report.comments.length === 0 && <p className="text-sm text-slate-500">Belum ada tanggapan.</p>}
        <ul className="space-y-3">{report.comments.map(c => <li key={c.id} className="rounded-lg bg-blue-50/60 p-3 text-sm">
          <p className="text-xs text-slate-600"><span className="font-semibold text-slate-700">{c.user.name}</span> · {dateWib(c.createdAt)}</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-slate-800">{c.message}</p>
        </li>)}</ul>
        {closed ? <p className="mt-3 text-sm text-slate-500">Laporan sudah ditutup; tanggapan baru tidak dapat dikirim.</p>
          : <form onSubmit={comment} className="mt-4 space-y-2">
            <label className="sr-only" htmlFor="comment-message">Tulis tanggapan</label>
            <textarea id="comment-message" name="message" required maxLength={2000} rows={3} className={field} placeholder="Tulis tanggapan untuk warga. Hindari data pribadi." />
            <button disabled={busy} className={btn.primary}>Kirim tanggapan</button>
          </form>}
      </Section>

      <Section title="Bukti pendukung" aside={<span className="text-xs text-slate-500">{report.attachments.length}/{MAX_ATTACHMENTS} file</span>}>
        {report.attachments.length === 0 && <p className="text-sm text-slate-500">Belum ada bukti.</p>}
        <ul className="space-y-2">{report.attachments.map(file => <li key={file.id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <Icon name="file" className="h-4 w-4 shrink-0 text-slate-400" />
          <a href={`/api/attachments/${file.id}`} className="min-w-0 flex-1 truncate font-medium text-[#1960A3] hover:underline">{file.fileName}</a>
          <span className="text-xs text-slate-500">{fileSize(file.size)}</span>
          {user.role === "ADMIN" && <button type="button" disabled={busy} aria-label={`Hapus ${file.fileName}`} className={btn.danger} onClick={() => { if (window.confirm(`Hapus bukti ${file.fileName}?`)) void mutation(`/api/attachments/${file.id}`, jsonOptions("DELETE"), "Bukti dihapus."); }}>Hapus</button>}
        </li>)}</ul>
        {!closed && report.attachments.length < MAX_ATTACHMENTS && <form onSubmit={upload} className="mt-3 flex flex-wrap items-center gap-3">
          <input aria-label="File bukti" type="file" name="file" accept="image/png,image/jpeg,application/pdf" required className="tap min-w-0 flex-1 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200" />
          <button disabled={busy} className={btn.secondary}>Unggah</button>
          <p className="w-full text-xs text-slate-500">PNG, JPEG, atau PDF. Maksimal {MAX_FILE_SIZE_MB} MB per file.</p>
        </form>}
      </Section>

      <Section title="Riwayat proses">
        <ol className="relative space-y-4 border-l-2 border-slate-200 pl-5">
          {report.statusHistories.map(row => <li key={row.id} className="relative text-sm">
            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#1960A3] ring-2 ring-slate-200" />
            <div className="flex flex-wrap items-center gap-2"><StatusBadge status={row.status} /><span className="text-xs text-slate-500">{dateWib(row.createdAt)} · {row.user?.name || "Sistem"}</span></div>
            {row.note && <p className="mt-1.5 text-slate-600">{row.note}</p>}
          </li>)}
        </ol>
      </Section>

      {user.role === "ADMIN" && <Section title="Publikasi" aside={report.isPublic && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Tampil di publik</span>}>
        <form key={`${report.isPublic}-${report.publicTitle}`} onSubmit={visibility} className="space-y-3">
          <p className="text-sm text-slate-500">Tulis judul dan ringkasan yang sudah disamarkan, tanpa identitas warga. Bukti dan kontak tetap privat.</p>
          <label className="tap flex items-center gap-2 text-sm font-medium text-slate-700"><input name="isPublic" type="checkbox" defaultChecked={report.isPublic} className="h-4 w-4 rounded border-slate-300 accent-[#1960A3]" />Tampilkan pada daftar laporan publik</label>
          <label className={labelText}>Judul publik<input name="publicTitle" maxLength={200} defaultValue={report.publicTitle || ""} className={field} /></label>
          <label className={labelText}>Ringkasan publik<textarea name="publicSummary" rows={3} maxLength={1000} defaultValue={report.publicSummary || ""} className={field} /></label>
          <button disabled={busy} className={btn.primary}>Simpan publikasi</button>
        </form>
      </Section>}
    </div>}
    <Toast message={toast} onClose={() => setToast(undefined)} />
  </Drawer>;
}
