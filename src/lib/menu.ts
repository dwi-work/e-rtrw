// Daftar menu sidebar. Menu muncul kalau pengguna punya izin yang dibutuhkan (null = semua pengguna).
export type ItemMenu = {
  label: string;
  href: string;
  ikon: "beranda" | "warga" | "iuran" | "surat" | "riwayat" | "pengaturan";
  izin: string | null;
};

export const DAFTAR_MENU: ItemMenu[] = [
  { label: "Beranda", href: "/beranda", ikon: "beranda", izin: null },
  { label: "Data Warga", href: "/warga", ikon: "warga", izin: "warga.lihat" },
  { label: "Iuran", href: "/iuran", ikon: "iuran", izin: "iuran.lihat" },
  { label: "Surat", href: "/surat", ikon: "surat", izin: "surat.lihat" },
  { label: "Riwayat", href: "/riwayat", ikon: "riwayat", izin: "riwayat.lihat" },
  { label: "Pengaturan", href: "/pengaturan", ikon: "pengaturan", izin: "pengaturan.lihat" },
];

// Nama peran yang ditampilkan ke pengguna
export const NAMA_PERAN: Record<string, string> = {
  admin: "Ketua RW (Admin)",
  ketua_rt: "Ketua RT",
  sekretaris: "Sekretaris",
  bendahara: "Bendahara",
};
