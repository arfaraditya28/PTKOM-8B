"use client";

/** Pesan untuk respons yang bukan JSON (misalnya halaman error dari hosting). */
function fallbackMessage(status: number): string {
  if (status === 413) return "Ukuran file atau data terlalu besar.";
  if (status === 504 || status === 408) return "Server terlalu lama merespons. Silakan coba lagi.";
  if (status >= 500) return "Server sedang bermasalah. Silakan coba lagi beberapa saat lagi.";
  return "Permintaan gagal. Silakan coba lagi.";
}

export async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...options, cache: "no-store", credentials: "same-origin" });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
  }

  // Hosting dapat mengembalikan HTML/teks (mis. 413 atau 504), jadi jangan langsung response.json().
  const text = await response.text();
  let result: { error?: string } | null = null;
  try { result = text ? JSON.parse(text) : null; } catch { result = null; }

  if (!response.ok) {
    if (response.status === 401 && window.location.pathname.startsWith("/admin")) {
      window.dispatchEvent(new Event("ptkom-session-expired"));
    }
    throw new Error(result?.error || fallbackMessage(response.status));
  }
  if (result === null) throw new Error(fallbackMessage(response.status));
  return result as T;
}

/** Beri tahu semua useApi di halaman agar memuat ulang data setelah ada perubahan. */
export const DATA_CHANGED_EVENT = "ptkom-data-changed";
export function notifyDataChanged() { window.dispatchEvent(new Event(DATA_CHANGED_EVENT)); }

export function jsonOptions(method: string, value?: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: value === undefined ? undefined : JSON.stringify(value) };
}

export { statusLabels } from "./constants";
export const inputStyle = "tap mt-1.5 w-full rounded-lg border border-control bg-white px-3 py-2.5 text-base font-normal text-slate-900 transition-colors placeholder:text-slate-500 hover:border-slate-600 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand md:text-sm";
export const buttonStyle = "tap inline-flex items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-50 disabled:hover:bg-brand";
export function dateWib(value: string) { return new Date(value).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }); }
