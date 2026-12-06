const links = [
  { href: "/pelaporan", label: "Buat pengaduan" },
  { href: "/tracking", label: "Lacak laporan" },
  { href: "/laporan-publik", label: "Laporan publik" },
  { href: "/login", label: "Login petugas" },
];

export function Footer() {
  return (
    <footer className="bg-navy px-6 py-12 text-sm text-white/85">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 md:grid-cols-[3fr_2fr_auto] md:gap-12">
        <div>
          <p className="text-base font-extrabold text-white">Kecamatan Sekampung</p>
          <p className="mt-3 leading-relaxed" suppressHydrationWarning>
            Jl. Raya Sekampung No. 124, Kab. Lampung Timur 40872
            <br />
            <a href="tel:+622287654321" className="hover:text-white hover:underline">(022) 87654321</a>
            {" / "}
            <a href="tel:+6281122334455" className="hover:text-white hover:underline">0811-2233-4455</a>
            <br />
            kecamatan.Sekampung@lampungtimurkab.go.id
          </p>
        </div>
        <div>
          <p className="text-base font-extrabold text-white">Jam pelayanan</p>
          <dl className="mt-3 max-w-xs space-y-0.5">
            <div className="flex justify-between gap-4"><dt>Senin - Kamis</dt><dd>08.00 - 15.30 WIB</dd></div>
            <div className="flex justify-between gap-4"><dt>Jumat</dt><dd>08.00 - 14.30 WIB</dd></div>
            <div className="flex justify-between gap-4"><dt>Sabtu - Minggu</dt><dd className="font-semibold text-[#F0A5A6]">Libur</dd></div>
          </dl>
        </div>
        <nav aria-label="Tautan layanan">
          <p className="text-base font-extrabold text-white">Layanan online 24/7</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-0.5 md:grid-cols-1">
            {links.map(link => <li key={link.href}><a href={link.href} className="underline-offset-4 hover:text-white hover:underline">{link.label}</a></li>)}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
