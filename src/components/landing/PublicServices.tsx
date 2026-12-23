"use client";
import { useApi } from "@/hooks/useApi";
import { LoadError } from "@/components/ui/LoadError";
type Service = { id: string; name: string; description: string; requirements: string; hours: string; contact: string | null };
export default function PublicServices() {
  const { data, error } = useApi<{ data: Service[] }>("/api/services");
  return <div className="mx-auto mt-8 grid max-w-[1120px] gap-4 md:grid-cols-2">
    {error && <LoadError className="md:col-span-2">Informasi layanan gagal dimuat. {error}</LoadError>}
    {!data && !error && <p role="status" className="text-center text-sm text-slate-600 md:col-span-2">Memuat informasi layanan...</p>}
    {data?.data.length === 0 && <p className="text-center text-sm text-slate-600 md:col-span-2">Informasi persyaratan dan jam layanan belum ditambahkan oleh kecamatan.</p>}
    {data?.data.map(service => <article key={service.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-[#0F365F]">{service.name}</h3><p className="mt-2 whitespace-pre-wrap text-sm">{service.description}</p><dl className="mt-4 space-y-3 text-sm"><div><dt className="font-semibold">Persyaratan</dt><dd className="whitespace-pre-wrap">{service.requirements}</dd></div><div><dt className="font-semibold">Jam pelayanan</dt><dd>{service.hours}</dd></div>{service.contact && <div><dt className="font-semibold">Kontak</dt><dd>{service.contact}</dd></div>}</dl></article>)}
  </div>;
}
