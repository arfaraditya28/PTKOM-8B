"use client";
import { notifyDataChanged } from "@/lib/client-api";

/** Pesan gagal memuat data, dengan tombol untuk memuat ulang tanpa menyegarkan halaman. */
export function LoadError({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div role="alert" className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 ${className}`}>
    <p>{children}</p>
    <button type="button" onClick={notifyDataChanged} className="tap font-semibold underline underline-offset-4 hover:no-underline">Coba lagi</button>
  </div>;
}
