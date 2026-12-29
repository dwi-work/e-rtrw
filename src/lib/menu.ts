// Daftar menu sidebar dan peran yang boleh melihatnya (sesuai PRD bagian 4).
// Dipakai di sidebar, supaya menu yang tidak boleh dibuka peran tertentu disembunyikan.
import type { Peran } from "@/lib/auth";

export type ItemMenu = {
  label: string;
  href: string;
  ikon: "beranda" | "warga" | "iuran" | "surat" | "riwayat" | "pengaturan";
  peranBoleh: Peran[];
};

export const DAFTAR_MENU: ItemMenu[] = [
  { label: "Beranda", href: "/beranda", ikon: "beranda", peranBoleh: ["admin", "ketua_rt", "sekretaris", "bendahara"] },
  { label: "Data Warga", href: "/warga", ikon: "warga", peranBoleh: ["admin", "ketua_rt", "sekretaris", "bendahara"] },
  { label: "Iuran", href: "/iuran", ikon: "iuran", peranBoleh: ["admin", "ketua_rt", "sekretaris", "bendahara"] },
  { label: "Surat", href: "/surat", ikon: "surat", peranBoleh: ["admin", "ketua_rt", "sekretaris"] },
  { label: "Riwayat", href: "/riwayat", ikon: "riwayat", peranBoleh: ["admin", "ketua_rt"] },
  { label: "Pengaturan", href: "/pengaturan", ikon: "pengaturan", peranBoleh: ["admin", "ketua_rt"] },
];

// Nama peran yang ditampilkan ke pengguna
export const NAMA_PERAN: Record<Peran, string> = {
  admin: "Ketua RW (Admin)",
  ketua_rt: "Ketua RT",
  sekretaris: "Sekretaris",
  bendahara: "Bendahara",
};
