import type { FiturLaporan, NavItem, Stat } from "@/types";

export const navItems: NavItem[] = [
  { href: "#profile", label: "Profile" },
  { href: "#karakteristik", label: "Karakteristik" },
  { href: "#layanan", label: "Layanan" },
];

export const stats: Stat[] = [
  { value: "148,34 km²", label: "Luas wilayah" },
  { value: "85", label: "Jumlah dusun" },
  { value: "319", label: "Jumlah RT" },
  { value: "68.210", label: "Jumlah penduduk" },
];

export const fiturLaporan: FiturLaporan[] = [
  { label: "Kategori pengaduan", description: "Pilih kategori agar laporan langsung diteruskan ke petugas yang menanganinya." },
  { label: "Identitas dirahasiakan", description: "Nama, kontak, dan bukti hanya dapat dilihat petugas, tidak pernah ditampilkan publik." },
  { label: "Lacak dengan kode", description: "Setiap laporan mendapat kode tracking untuk memantau status dan tanggapan petugas." },
  { label: "Respons 24 jam", description: "Petugas menanggapi laporan yang masuk dalam waktu 24 jam." },
];

export const statusLabels: Record<string, string> = {
  DIAJUKAN: "Menunggu verifikasi", DIVERIFIKASI: "Diverifikasi", DIPROSES: "Sedang diproses", SELESAI: "Selesai", DITOLAK: "Ditolak",
};

// Batas unggahan bukti. Vercel menolak body request > 4,5 MB, jadi 4 MB per file.
export const MAX_FILE_SIZE_MB = 4;
export const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_ATTACHMENTS = 3;
