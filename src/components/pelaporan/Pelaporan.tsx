"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Dropdown } from "@/components/ui/Dropdown";
import { requestJson, jsonOptions } from "@/lib/client-api";
import { MAX_ATTACHMENTS, MAX_FILE_SIZE, MAX_FILE_SIZE_MB } from "@/lib/constants";

type Category = {
  id: string;
  name: string;
  description: string | null;
};

type CreateSuccess = {
  id: string;
  uploadToken: string;
  reportNumber: string;
  trackingCode: string;
};

const initialForm = {
  title: "",
  description: "",
  incidentDate: "",
  location: "",
  agency: "",
  categoryId: "",
  reporterName: "",
  reporterContact: "",
};

export default function Pelaporan() {
  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState<Category[]>();
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CreateSuccess | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [today] = useState(() => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
  const [files, setFiles] = useState<File[]>([]);
  const [uploadMessage, setUploadMessage] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    requestJson<{ data: Category[] }>("/api/categories")
      .then((json) => setCategories(json.data))
      .catch(() => setCategoriesError("Kategori gagal dimuat. Coba muat ulang halaman."));
  }, []);

  // Form jauh lebih panjang dari halaman hasil; tanpa ini warga tertinggal di bawah dan tidak melihat kode trackingnya.
  useEffect(() => {
    if (!result) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    resultHeading.current?.focus({ preventScroll: true });
  }, [result]);

  function set<K extends keyof typeof initialForm>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function uploadFiles(report: CreateSuccess, pending: File[]) {
    const failed: File[] = [];
    for (const file of pending) {
      try {
        const body = new FormData(); body.append("file", file);
        await requestJson(`/api/reports/${report.id}/attachments`, {
          method: "POST", headers: { Authorization: `Bearer ${report.uploadToken}` }, body,
        });
      } catch { failed.push(file); }
    }
    setFiles(failed);
    setUploadMessage(failed.length ? `${failed.length} bukti belum terunggah. Laporan sudah tersimpan; coba unggah ulang tanpa membuat laporan baru. Jika token sudah kedaluwarsa, hubungi petugas.` : pending.length ? "Semua bukti berhasil diunggah." : "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!form.categoryId) {
      setSubmitError("Pilih kategori laporan terlebih dahulu.");
      return;
    }
    setSubmitting(true);
    try {
      const created = await requestJson<CreateSuccess>(
        "/api/reports",
        jsonOptions("POST", { ...form, agency: form.agency.trim() || undefined }),
      );
      setResult(created);
      await uploadFiles(created, files);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal mengirim laporan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyError(false);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
      setCopyError(true);
    }
  }

  if (result) {
    return (
      <div className="min-h-screen bg-[#F1F1F1] px-6 py-10">
        <section className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10">
          <div className="mx-auto w-fit rounded border border-green-300 bg-green-50 px-4 py-2 text-sm font-semibold text-green-800">
            Laporan Berhasil Dibuat!
          </div>
          <h1 ref={resultHeading} tabIndex={-1} className="mt-6 text-2xl font-bold">
            Simpan Nomor Laporan Anda
          </h1>
          <p className="mt-1 text-sm">
            Gunakan kode tracking untuk memantau status laporan.
          </p>
          <div className="mx-auto mt-6 max-w-xl space-y-3 rounded-lg border-2 border-[#1960A3] p-4 text-left sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-500">Nomor Laporan</p>
                <p className="text-lg font-bold">{result.reportNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => copy(result.reportNumber, "number")}
                className="tap shrink-0 rounded-md bg-[#F1F4F6] px-3 py-1.5 text-xs font-bold text-[#0F365F] hover:brightness-95"
              >
                {copied === "number" ? "Tersalin!" : "Salin"}
              </button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-500">Kode Tracking</p>
                <p className="break-all text-lg font-bold">{result.trackingCode}</p>
              </div>
              <button
                type="button"
                onClick={() => copy(result.trackingCode, "tracking")}
                className="tap shrink-0 rounded-md bg-[#F1F4F6] px-3 py-1.5 text-xs font-bold text-[#0F365F] hover:brightness-95"
              >
                {copied === "tracking" ? "Tersalin!" : "Salin"}
              </button>
            </div>
          </div>
          {copyError && <p role="alert" className="mt-4 text-sm text-red-700">Browser tidak mengizinkan salin otomatis. Blok teks kodenya, lalu salin manual.</p>}
          {submitting && <p className="mt-4" role="status">Mengunggah bukti, tunggu sampai selesai...</p>}
          {uploadMessage && <p role="status" className="mx-auto mt-4 max-w-xl text-sm">{uploadMessage}</p>}
          {files.length > 0 && !submitting && <button type="button" onClick={async () => {
            setSubmitting(true); try { await uploadFiles(result, files); } finally { setSubmitting(false); }
          }} className="tap mt-4 rounded bg-blue-100 px-4 py-2 text-blue-800 hover:bg-blue-200">Coba unggah bukti lagi</button>}
          <Link href="/tracking" className="tap mx-auto mt-5 flex w-fit items-center justify-center py-2 text-blue-700 underline hover:no-underline">Lacak laporan dengan kode tracking</Link>
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setFiles([]); setUploadMessage("");
              setForm(initialForm);
              setResult(null);
            }}
            className="tap mt-6 rounded-md bg-[#1960A3] px-6 py-2 text-sm font-bold text-white shadow transition hover:brightness-110 disabled:opacity-60"
          >
            Buat Laporan Lain
          </button>
        </section>
      </div>
    );
  }

  const inputClass =
    "tap w-full rounded-lg border border-control bg-white px-3 py-2.5 text-base text-slate-900 transition-colors placeholder:text-slate-500 hover:border-slate-600 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand md:text-sm";
  const labelClass = "mb-1.5 block text-left text-sm font-bold text-navy";

  return (
    <div className="min-h-screen bg-[#F1F1F1] px-6 py-10">
      <section className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Sampaikan Laporan Anda
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Layanan aspirasi dan pengaduan online warga. Laporan diteruskan
          langsung kepada instansi pemerintah yang berwenang.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="f-title" className={labelClass}>
            Judul Laporan
          </label>
          <input
            type="text"
            required
            minLength={5}
            maxLength={200}
            value={form.title}
            id="f-title"
            onChange={(e) => set("title", e.target.value)}
            placeholder="Contoh: Jalan rusak di depan SD Negeri 1"
            className={inputClass}/>
        </div>

        <div>
          <label htmlFor="f-description" className={labelClass}>
            Isi Laporan
          </label>
          <textarea
            rows={4}
            maxLength={10000}
            required
            minLength={10}
            value={form.description}
            id="f-description"
            onChange={(e) => set("description", e.target.value)}
            placeholder="Jelaskan kronologi, dampak, dan detail kejadian secara jelas."
            className={inputClass}/>
        </div>

        <div className="grid gap-4 text-left sm:grid-cols-2">
        <div>
          <label htmlFor="f-incidentDate" className={labelClass}>
            Tanggal Kejadian
          </label>
          <input
            type="date"
            required
            max={today}
            value={form.incidentDate}
            id="f-incidentDate"
            onChange={(e) => set("incidentDate", e.target.value)}
            className={inputClass}/>
        </div>

        <div>
          <label htmlFor="f-location" className={labelClass}>
            Lokasi Kejadian
          </label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={500}
            value={form.location}
            id="f-location"
            onChange={(e) => set("location", e.target.value)}
            placeholder="Contoh: Jl. Raya Sekampung, Desa Sumbergede"
            className={inputClass}/>
        </div>

        <div>
          <label htmlFor="f-agency" className={labelClass}>
              Instansi Tujuan
          </label>
          <input
            type="text"
            required
            maxLength={200}
            placeholder="Contoh: Dinas PUPR"
            value={form.agency}
            id="f-agency"
            onChange={(e) => set("agency", e.target.value)}
            className={inputClass}/>
        </div>

        <div>
          <p id="f-category-label" className={labelClass}>
            Kategori Laporan
          </p>
          <Dropdown
            ariaLabelledBy="f-category-label"
            value={form.categoryId}
            onChange={(id) => set("categoryId", id)}
            placeholder={categoriesError ? "Kategori tidak tersedia" : categories ? "Pilih kategori" : "Memuat kategori..."}
            options={(categories ?? []).map((c) => ({ value: c.id, label: c.name }))}
          />
          {categoriesError && (
            <p role="alert" className="mt-1 text-left text-xs font-semibold text-red-700">
              {categoriesError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="f-reporterName" className={labelClass}>
            Nama Pelapor
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={form.reporterName}
            id="f-reporterName"
            onChange={(e) => set("reporterName", e.target.value)}
            placeholder="Nama lengkap Anda"
            className={inputClass}/>
        </div>

        <div>
          <label htmlFor="f-reporterContact" className={labelClass}>
            No HP Pelapor
          </label>
          <input
            type="tel"
            required
            minLength={9}
            maxLength={20}
            placeholder="Contoh: 08123456789"
            value={form.reporterContact}
            id="f-reporterContact"
            onChange={(e) => set("reporterContact", e.target.value)}
            className={inputClass}/>
        </div>
        </div>

        <div className="mt-8 rounded-lg bg-[#F1F4F6] px-6 py-5 text-center">
          <p className="block text-lg font-semibold">Bukti pendukung (opsional)</p>
          <p className="mt-1 text-sm">Pilih maksimal {MAX_ATTACHMENTS} file PNG, JPEG, atau PDF; maksimal {MAX_FILE_SIZE_MB} MB per file. Bukti hanya dapat dilihat petugas.</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) fileInputRef.current.value = "";
                fileInputRef.current?.click();
              }}
              className="tap inline-flex items-center gap-2 rounded-md bg-[#1960A3] px-4 py-2 text-sm font-bold text-white shadow transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1960A3] focus-visible:ring-offset-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m17 8-5-5-5 5" />
                <path d="M12 3v12" />
              </svg>
              {files.length ? "Ganti File" : "Pilih File"}
            </button>
            <span className="text-xs text-slate-600">
              {files.length ? `${files.length} file dipilih` : "PNG, JPG, atau PDF"}
            </span>
          </div>
          <input
            ref={fileInputRef}
            id="evidence"
            type="file"
            multiple
            accept="image/png,image/jpeg,application/pdf"
            className="hidden"
            onChange={event => {
              const selected = Array.from(event.target.files || []);
              if (selected.length > MAX_ATTACHMENTS || selected.some(file => file.size > MAX_FILE_SIZE)) {
                setSubmitError(`Pilih maksimal ${MAX_ATTACHMENTS} file, masing-masing maksimal ${MAX_FILE_SIZE_MB} MB.`); event.target.value = ""; setFiles([]); return;
              }
              setSubmitError(null); setFiles(selected);
            }}
          />
          {files.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {files.map((file, index) => (
                <li key={`${file.name}-${file.size}-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-1.5">
                  <span className="min-w-0 break-all text-left">{file.name}</span>
                  <span className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-left text-xs text-slate-600">Nama, kontak, lokasi lengkap, dan bukti tersimpan untuk petugas. Laporan baru tidak langsung tampil publik. Admin hanya mempublikasikan judul dan ringkasan yang telah diperiksa tanpa identitas warga.</p>

        {submitError && (
          <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-left text-sm font-semibold text-red-700">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="tap mt-6 w-full rounded-lg bg-brand px-8 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-60">
            {submitting ? "Mengirim laporan..." : "Kirim Laporan"}
        </button>
        </form>

      </section>
    </div>
  );
}
