"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { requestJson, jsonOptions } from "@/lib/client-api";
import { useSession } from "./Session";
import { Icon, useOverlay, type IconName } from "./ui";

type NavLink = { href: string; label: string; icon: IconName; adminOnly?: boolean };
const navLinks: NavLink[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/laporan", label: "Laporan Warga", icon: "inbox" },
  { href: "/admin/kategori", label: "Kategori", icon: "tag", adminOnly: true },
  { href: "/admin/pengguna", label: "Pengguna", icon: "users", adminOnly: true },
  { href: "/admin/layanan", label: "Layanan Publik", icon: "briefcase", adminOnly: true },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const user = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const drawer = useOverlay(menuOpen, () => setMenuOpen(false));
  const links = navLinks.filter(link => !link.adminOnly || user.role === "ADMIN");
  const current = links.find(link => link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href));
  const displayName = user.name || user.username;

  async function logout() {
    setLoggingOut(true);
    // Sesi dihapus di server; walau gagal (mis. sesi sudah kedaluwarsa), tetap kembali ke login.
    try { await requestJson("/api/auth/logout", jsonOptions("POST")); } catch { /* abaikan */ }
    router.replace("/login"); router.refresh();
  }

  const sidebar = <div className="flex h-full flex-col">
    <Link href="/admin" className="flex items-center gap-3 px-5 py-5 max-lg:pr-16" onClick={() => setMenuOpen(false)}>
      <Image src="/logo-sekampung.png" width={40} height={40} alt="" className="h-10 w-auto" loading="eager" />
      <span className="leading-tight"><span className="block font-bold text-white">Kecamatan Sekampung</span><span className="block text-xs text-blue-200">Panel Pengaduan Warga</span></span>
    </Link>
    <nav aria-label="Menu admin" className="flex-1 space-y-1 px-3 py-2">
      {links.map(link => {
        const active = link === current;
        return <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined}
          className={`tap flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white text-[#0F3460] shadow-sm" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}>
          <Icon name={link.icon} />{link.label}
        </Link>;
      })}
    </nav>
    <div className="space-y-1 border-t border-white/10 px-3 py-3">
      <Link href="/" className="tap flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white"><Icon name="home" />Beranda publik</Link>
      <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#1960A3] text-sm font-bold text-white">{displayName.slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-sm font-semibold text-white">{displayName}</span><span className="block text-xs text-blue-200">{user.role === "ADMIN" ? "Admin" : "Petugas"}</span></span>
        <button type="button" onClick={logout} disabled={loggingOut} title="Keluar" aria-label="Keluar" className="tap grid place-items-center rounded-lg p-2 text-blue-100 hover:bg-white/10 hover:text-white disabled:opacity-50"><Icon name="logout" /></button>
      </div>
    </div>
  </div>;

  return <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
    <aside className="on-navy fixed inset-y-0 left-0 z-30 hidden w-64 bg-[#0F3460] lg:block">{sidebar}</aside>

    {menuOpen && <div className="fixed inset-0 z-40 lg:hidden">
      <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMenuOpen(false)} />
      <div ref={drawer} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Menu admin" className="on-navy relative h-full w-72 max-w-[85vw] overflow-y-auto bg-[#0F3460] shadow-xl outline-none">
        <button type="button" onClick={() => setMenuOpen(false)} aria-label="Tutup menu" className="tap absolute right-2 top-4 grid place-items-center rounded-lg p-2 text-blue-100 hover:bg-white/10 hover:text-white"><Icon name="x" /></button>
        {sidebar}
      </div>
    </div>}

    <div className="lg:pl-64">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Buka menu" aria-haspopup="dialog" aria-expanded={menuOpen} className="tap grid place-items-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"><Icon name="menu" /></button>
        <span className="font-bold text-[#0F3460]">{current?.label ?? "Admin"}</span>
      </header>
      <main id="konten" className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  </div>;
}
