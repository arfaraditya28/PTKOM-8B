"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { requestJson, jsonOptions, notifyDataChanged } from "@/lib/client-api";
import { Dropdown } from "@/components/ui/Dropdown";
import { useSession } from "./Session";
import { LoadError } from "@/components/ui/LoadError";
import { btn, Card, EmptyState, field, Icon, labelText, Modal, PageHeader, Skeleton, Toast, type IconName, type ToastMessage } from "./ui";

// Dropdown kustom tidak boleh dibungkus <label>: klik opsi akan diteruskan ke tombol dan membuka menu lagi.
function RoleField({ name, label, initial }: { name: string; label: string; initial: string }) {
  const [role, setRole] = useState(initial);
  return <div className={labelText}>
    <span id={`${name}-label`}>{label}</span>
    <input type="hidden" name={name} value={role} />
    <Dropdown ariaLabelledBy={`${name}-label`} value={role} onChange={setRole} className="mt-1.5"
      options={[{ value: "PETUGAS", label: "Petugas" }, { value: "ADMIN", label: "Admin" }]} />
  </div>;
}

type Row = { id: string; name: string; [key: string]: unknown };
type Field = { key: string; label: string; type?: "password" | "textarea" | "role" | "checkbox"; required?: boolean; max?: number; hint?: string; full?: boolean };
type Column = { label: string; render: (row: Row) => React.ReactNode; className?: string };

type CrudConfig = {
  title: string; description: string; noun: string; icon: IconName; path: string; fields: Field[]; columns: Column[];
  /** Akun pengguna: hapus = nonaktifkan; ubah akun sendiri = keluar. */
  users?: boolean;
};

const pill = (on: boolean, yes: string, no: string) =>
  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${on ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{on ? yes : no}</span>;
const muted = (value: unknown) => <span className="line-clamp-2 whitespace-pre-line text-slate-500">{String(value || "Belum diisi")}</span>;

function Crud({ title, description, noun, icon, path, fields, columns, users = false }: CrudConfig) {
  const router = useRouter();
  const session = useSession();
  const { data, error } = useApi<{ data: Row[] }>(path);
  const [editing, setEditing] = useState<Row | null>(); // undefined = tertutup, null = tambah baru
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastMessage>();
  const visibleFields = fields.filter(f => !(f.key === "isActive" && users && !editing));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setToast(undefined);
    const form = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const f of visibleFields) {
      const raw = String(form.get(f.key) ?? "");
      const value = f.type === "checkbox" ? form.has(f.key) : f.type === "password" ? raw : raw.trim();
      if (f.key === "password" && !value && editing) continue; // kosong = password tidak diganti
      payload[f.key] = value;
    }
    try {
      await requestJson(editing ? `${path}/${editing.id}` : path, jsonOptions(editing ? "PATCH" : "POST", payload));
      if (users && editing?.id === session.id) { router.replace("/login"); router.refresh(); return; }
      setEditing(undefined); notifyDataChanged();
      setToast({ text: editing ? `${noun} berhasil diperbarui.` : `${noun} berhasil ditambahkan.`, ok: true });
    } catch (e) { setToast({ text: e instanceof Error ? e.message : "Gagal menyimpan.", ok: false }); }
    finally { setBusy(false); }
  }
  async function remove(row: Row) {
    if (!window.confirm(users ? `Nonaktifkan akun ${row.name}? Riwayatnya tetap disimpan.` : `Hapus ${noun.toLowerCase()} "${row.name}"?`)) return;
    setBusy(true); setToast(undefined);
    try {
      await requestJson(`${path}/${row.id}`, jsonOptions("DELETE"));
      if (users && row.id === session.id) { router.replace("/login"); router.refresh(); return; }
      notifyDataChanged(); setToast({ text: users ? "Akun dinonaktifkan." : `${noun} dihapus.`, ok: true });
    } catch (e) { setToast({ text: e instanceof Error ? e.message : "Gagal menghapus.", ok: false }); }
    finally { setBusy(false); }
  }

  return <>
    <PageHeader title={title} description={description}
      actions={<button type="button" disabled={busy} onClick={() => setEditing(null)} className={btn.primary}><Icon name="plus" className="h-4 w-4" />Tambah {noun.toLowerCase()}</button>} />

    <Card>
      {error && <div className="p-4"><LoadError>{error}</LoadError></div>}
      {!data && !error && <div className="space-y-3 p-4">{[0, 1, 2].map(i => <Skeleton key={i} className="h-12" />)}</div>}
      {data?.data.length === 0 && <EmptyState icon={icon} title={`Belum ada ${noun.toLowerCase()}`}>Klik &quot;Tambah {noun.toLowerCase()}&quot; untuk membuat data pertama.</EmptyState>}
      {!!data?.data.length && <div className="relative overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>{columns.map(c => <th key={c.label} className="px-4 py-3 font-semibold">{c.label}</th>)}<th className="px-4 py-3"><span className="sr-only">Tindakan</span></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.data.map(row => <tr key={row.id} className="hover:bg-slate-50/70">
              {columns.map(c => <td key={c.label} className={`px-4 py-3.5 align-top ${c.className ?? ""}`}>{c.render(row)}</td>)}
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <button type="button" disabled={busy} onClick={() => setEditing(row)} aria-label={`Ubah ${row.name}`} className={btn.ghost}>Ubah</button>
                <button type="button" disabled={busy || (users && row.isActive === false)} onClick={() => remove(row)} aria-label={`${users ? "Nonaktifkan" : "Hapus"} ${row.name}`} className={btn.danger}>{users ? "Nonaktifkan" : "Hapus"}</button>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>}
    </Card>

    <Modal open={editing !== undefined} title={editing ? `Ubah ${noun.toLowerCase()}` : `Tambah ${noun.toLowerCase()}`} onClose={() => setEditing(undefined)}>
      <form key={editing?.id ?? "new"} onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {visibleFields.map(f => f.type === "checkbox"
          ? <label key={f.key} className="tap flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
            <input type="checkbox" name={f.key} defaultChecked={editing ? Boolean(editing[f.key]) : true} className="h-4 w-4 rounded border-slate-300 accent-[#1960A3]" />{f.label}
          </label>
          : f.type === "role" ? <RoleField key={f.key} name={f.key} label={f.label} initial={String(editing?.role || "PETUGAS")} />
          : <label key={f.key} className={`${labelText} ${f.full || f.type === "textarea" ? "sm:col-span-2" : ""}`}>
            {f.label}{(f.required || (f.type === "password" && !editing)) && <span className="text-rose-600"> *</span>}
            {f.type === "textarea" ? <textarea name={f.key} required={f.required} maxLength={f.max} rows={3} defaultValue={String(editing?.[f.key] ?? "")} className={field} />
              : <input name={f.key} type={f.type || "text"} required={f.required || (f.type === "password" && !editing)}
                minLength={f.type === "password" ? 10 : undefined} maxLength={f.type === "password" ? 72 : f.max}
                autoComplete={f.type === "password" ? "new-password" : "off"}
                defaultValue={f.type === "password" ? "" : String(editing?.[f.key] ?? "")} className={field} />}
            {f.hint && <span className="mt-1 block text-xs font-normal text-slate-500">{f.type === "password" && editing ? "Kosongkan jika tidak ingin mengganti. " : ""}{f.hint}</span>}
          </label>)}
        {users && editing?.id === session.id && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 sm:col-span-2">Ini akun Anda sendiri. Setelah disimpan, Anda perlu login ulang.</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-2">
          <button type="button" onClick={() => setEditing(undefined)} className={btn.secondary}>Batal</button>
          <button disabled={busy} className={btn.primary}>{busy ? "Menyimpan…" : "Simpan"}</button>
        </div>
      </form>
    </Modal>
    <Toast message={toast} onClose={() => setToast(undefined)} />
  </>;
}

export function CategoryManager() {
  return <Crud title="Kategori Laporan" description="Kategori yang dapat dipilih warga saat membuat laporan." noun="Kategori" icon="tag" path="/api/admin/categories"
    fields={[{ key: "name", label: "Nama kategori", required: true, max: 100, full: true }, { key: "description", label: "Deskripsi", type: "textarea", max: 500 }]}
    columns={[
      { label: "Nama", render: r => <span className="font-semibold text-slate-800">{r.name}</span> },
      { label: "Deskripsi", render: r => muted(r.description), className: "max-w-[420px]" },
      { label: "Laporan", render: r => <span className="font-medium text-slate-700">{(r._count as { reports?: number } | undefined)?.reports ?? 0}</span> },
    ]} />;
}

export function UserManager() {
  return <Crud title="Pengguna Internal" description="Akun admin dan petugas yang dapat mengelola laporan." noun="Pengguna" icon="users" path="/api/admin/users" users
    fields={[
      { key: "name", label: "Nama lengkap", required: true, max: 100 },
      { key: "username", label: "Username", required: true, max: 50, hint: "Huruf, angka, titik, garis bawah, atau strip." },
      { key: "password", label: "Kata sandi", type: "password", hint: "Minimal 10 karakter." },
      { key: "role", label: "Peran", type: "role" },
      { key: "isActive", label: "Akun aktif", type: "checkbox" },
    ]}
    columns={[
      { label: "Nama", render: r => <span className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-[#1960A3]">{r.name.slice(0, 1).toUpperCase()}</span><span><span className="block font-semibold text-slate-800">{r.name}</span><span className="block text-xs text-slate-500">@{String(r.username)}</span></span></span> },
      { label: "Peran", render: r => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${r.role === "ADMIN" ? "bg-indigo-50 text-indigo-700" : "bg-sky-50 text-sky-700"}`}>{r.role === "ADMIN" ? "Admin" : "Petugas"}</span> },
      { label: "Status", render: r => pill(r.isActive === true, "Aktif", "Nonaktif") },
    ]} />;
}

export function ServiceManager() {
  return <Crud title="Layanan Publik" description="Informasi layanan yang tampil di halaman beranda." noun="Layanan" icon="briefcase" path="/api/admin/services"
    fields={[
      { key: "name", label: "Nama layanan", required: true, max: 150 },
      { key: "hours", label: "Jam layanan", required: true, max: 500 },
      { key: "description", label: "Deskripsi", type: "textarea", required: true, max: 5000 },
      { key: "requirements", label: "Persyaratan", type: "textarea", required: true, max: 5000 },
      { key: "contact", label: "Kontak", max: 200, full: true },
      { key: "isActive", label: "Tampilkan di halaman publik", type: "checkbox" },
    ]}
    columns={[
      { label: "Layanan", render: r => <span><span className="block font-semibold text-slate-800">{r.name}</span><span className="mt-0.5 block">{muted(r.description)}</span></span>, className: "max-w-[420px]" },
      { label: "Jam layanan", render: r => muted(r.hours) },
      { label: "Status", render: r => pill(r.isActive === true, "Tampil", "Disembunyikan") },
    ]} />;
}
