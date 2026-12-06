"use client";
import { useApi } from "@/hooks/useApi";

type Service = { id: string; name: string; description: string; requirements: string; hours: string; contact: string | null };

export default function PublicServices() {
  const { data, error } = useApi<{ data: Service[] }>("/api/services");
  if (error) {
    return <p role="alert" className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">Informasi layanan gagal dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  }
  if (!data?.data.length) return null;
  return <div className="mt-10">
    <h3 className="text-xl font-extrabold text-navy">Layanan administrasi</h3>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {data.data.map(service => <article key={service.id} className="rounded-2xl bg-white p-6 shadow-sm">
        <h4 className="text-lg font-bold text-navy">{service.name}</h4>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{service.description}</p>
        <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
          <div><dt className="font-semibold text-slate-900">Persyaratan</dt><dd className="mt-0.5 whitespace-pre-wrap text-slate-700">{service.requirements}</dd></div>
          <div><dt className="font-semibold text-slate-900">Jam pelayanan</dt><dd className="mt-0.5 text-slate-700">{service.hours}</dd></div>
          {service.contact && <div><dt className="font-semibold text-slate-900">Kontak</dt><dd className="mt-0.5 text-slate-700">{service.contact}</dd></div>}
        </dl>
      </article>)}
    </div>
  </div>;
}
