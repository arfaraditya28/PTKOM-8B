"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { requestJson, jsonOptions, inputStyle, buttonStyle } from "@/lib/client-api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      await requestJson("/api/auth/login", jsonOptions("POST", { username: form.get("username"), password: form.get("password") }));
      router.replace("/admin"); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Login gagal."); setBusy(false); }
  }
  return <main className="flex min-h-screen items-center justify-center bg-surface px-6 py-12">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <Image src="/logo-sekampung.png" width={40} height={46} alt="" className="h-11 w-auto" priority />
        <p className="leading-tight"><span className="block font-extrabold text-navy">Kecamatan Sekampung</span><span className="block text-xs text-slate-500">Panel Pengaduan Warga</span></p>
      </div>
      <h1 className="mt-8 text-2xl font-extrabold tracking-tight text-navy">Masuk sebagai petugas</h1>
      <p className="mt-1 text-sm text-slate-600">Gunakan akun admin atau petugas yang diberikan kecamatan.</p>
      <form onSubmit={login} className="mt-6 space-y-4">
        <label className="block text-sm font-bold text-navy">Username<input name="username" autoComplete="username" required maxLength={50} className={inputStyle} /></label>
        <label className="block text-sm font-bold text-navy">Kata sandi<input name="password" type="password" autoComplete="current-password" required className={inputStyle} /></label>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <button type="submit" disabled={busy} className={`${buttonStyle} w-full`}>{busy ? "Memeriksa..." : "Masuk"}</button>
      </form>
      <Link href="/" className="mt-6 inline-block rounded text-sm font-semibold text-brand underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">Kembali ke beranda</Link>
    </section>
  </main>;
}
