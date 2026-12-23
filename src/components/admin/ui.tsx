"use client";
import { useEffect, useRef } from "react";
import { statusLabels } from "@/lib/constants";

export const btn = {
  primary: "tap inline-flex items-center justify-center gap-2 rounded-lg bg-[#1960A3] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#154f87] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1960A3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  secondary: "tap inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1960A3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  danger: "tap inline-flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50",
  ghost: "tap inline-flex items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#1960A3] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50",
};
export const field = "tap mt-1.5 w-full rounded-lg border border-control bg-white px-3 py-2 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-brand focus:ring-1 focus:ring-brand md:text-sm";
export const labelText = "block text-sm font-medium text-slate-700";

const paths = {
  dashboard: "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
  tag: "M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  briefcase: "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
  home: "m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  menu: "M3 12h18M3 6h18M3 18h18",
  x: "M18 6 6 18M6 6l12 12",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  plus: "M12 5v14M5 12h14",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  check: "M20 6 9 17l-5-5",
  activity: "M22 12h-4l-3 9L9 3l-3 9H2",
  alert: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  chevronLeft: "m15 18-6-6 6-6",
  chevronRight: "m9 18 6-6-6-6",
};
export type IconName = keyof typeof paths;
export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={paths[name]} /></svg>;
}

const statusStyle: Record<string, string> = {
  DIAJUKAN: "bg-amber-50 text-amber-800 ring-amber-200",
  DIVERIFIKASI: "bg-sky-50 text-sky-800 ring-sky-200",
  DIPROSES: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  SELESAI: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  DITOLAK: "bg-rose-50 text-rose-800 ring-rose-200",
};
export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle[status] ?? "bg-slate-50 text-slate-700 ring-slate-200"}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />{statusLabels[status] ?? status}
  </span>;
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="text-2xl font-bold tracking-tight text-[#0F3460]">{title}</h1>{description && <p className="mt-1 text-sm text-slate-600">{description}</p>}</div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>;
}
export function Card({ title, description, actions, children, className = "" }: { title?: string; description?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
    {(title || actions) && <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div>{title && <h2 className="text-base font-bold text-slate-800">{title}</h2>}{description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}</div>{actions}
    </div>}
    {children}
  </section>;
}
export function EmptyState({ icon = "inbox", title, children }: { icon?: IconName; title: string; children?: React.ReactNode }) {
  return <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
    <span className="rounded-full bg-slate-100 p-3 text-slate-400"><Icon name={icon} className="h-6 w-6" /></span>
    <p className="font-semibold text-slate-700">{title}</p>{children && <div className="text-sm text-slate-500">{children}</div>}
  </div>;
}
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />;
}
const focusable = 'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Escape menutup, Tab berputar di dalam panel, dan fokus kembali ke pemicu setelah ditutup. */
export function useOverlay(open: boolean, onClose: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { close.current(); return; }
      if (event.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(focusable)].filter(item => item.offsetParent !== null);
      const first = items[0], last = items[items.length - 1], active = document.activeElement;
      const outside = !panel.current.contains(active);
      if (event.shiftKey && (active === first || active === panel.current || outside)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (active === last || outside)) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; previous?.focus(); };
  }, [open]);
  return panel;
}
export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const panel = useOverlay(open, onClose);
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-[2px] sm:items-center" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-2xl bg-white shadow-xl outline-none">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h2 className="text-lg font-bold text-slate-800">{title}</h2><button type="button" onClick={onClose} aria-label="Tutup" className="tap grid place-items-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><Icon name="x" /></button></div>
      <div className="px-5 py-5">{children}</div>
    </div>
  </div>;
}
export function Drawer({ open, title, subtitle, onClose, children }: { open: boolean; title: string; subtitle?: React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  const panel = useOverlay(open, onClose);
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="flex h-full w-full max-w-2xl flex-col bg-[#F8FAFC] shadow-2xl outline-none">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
        <div className="min-w-0"><h2 className="truncate text-lg font-bold text-slate-800">{title}</h2>{subtitle && <div className="mt-1">{subtitle}</div>}</div>
        <button type="button" onClick={onClose} aria-label="Tutup detail" className="tap grid shrink-0 place-items-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><Icon name="x" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
    </div>
  </div>;
}

export type ToastMessage = { text: string; ok: boolean } | undefined;
export function Toast({ message, onClose }: { message: ToastMessage; onClose: () => void }) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!message?.ok) return; // pesan error tetap tampil sampai ditutup
    const timer = setTimeout(() => close.current(), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  if (!message) return null;
  return <div role={message.ok ? "status" : "alert"} className={`on-navy fixed bottom-6 left-1/2 z-[60] flex max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${message.ok ? "bg-emerald-700" : "bg-rose-700"}`}>
    <Icon name={message.ok ? "check" : "alert"} className="h-4 w-4 shrink-0" /><span>{message.text}</span>
    <button type="button" onClick={onClose} aria-label="Tutup pesan" className="tap ml-1 grid shrink-0 place-items-center rounded p-0.5 hover:bg-white/15"><Icon name="x" className="h-4 w-4" /></button>
  </div>;
}
