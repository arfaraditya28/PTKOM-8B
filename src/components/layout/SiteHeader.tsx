import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white">
      <div className="flex w-full items-center justify-between gap-4 px-6 py-4 sm:px-10 lg:px-14">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Image
            src="/logo-sekampung.png"
            alt="Logo Kecamatan Sekampung"
            width={56}
            height={56}
            className="h-11 w-auto shrink-0 sm:h-14"
            loading="eager"
          />
          <span className="flex min-w-0 flex-col leading-tight text-left">
            <span className="text-base font-extrabold leading-tight tracking-tight text-black sm:text-2xl">
              Kecamatan Sekampung
            </span>
            <span className="text-xs text-black sm:text-sm">
              Portal Layanan Publik
            </span>
          </span>
        </Link>
        <Link
          href="/"
          className="tap inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border-2 border-[#1960A3] px-3 py-2 text-xs font-semibold text-[#1960A3] transition-colors hover:bg-[#1960A3] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1960A3] focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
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
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          <span>
            <span className="max-sm:sr-only">Kembali ke </span>Beranda
          </span>
        </Link>
      </div>
    </header>
  );
}
