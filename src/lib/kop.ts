// Kop surat, logo, kota, lingkungan (RT/RW), dan nama penanda tangan.
// Disimpan di tabel pengaturan_umum (format key-value).
import { getDb } from "@/lib/database";

export const JUMLAH_BARIS_KOP = 4;
export const BATAS_LOGO_BYTE = 500 * 1024;
const TIPE_LOGO = ["image/png", "image/jpeg", "image/webp"];

export type Lingkungan = "RT" | "RW";

export type Kop = {
  baris: string[];
  logo: string | null;
  kota: string;
  jenis_lingkungan: Lingkungan;
  nama_ketua_rt: string;
  nama_ketua_rw: string;
};

function bacaNilai(kunci: string): string {
  const r = getDb().prepare("SELECT nilai FROM pengaturan_umum WHERE kunci = ?").get(kunci) as { nilai: string } | undefined;
  return r?.nilai ?? "";
}

export function ambilKop(): Kop {
  const baris: string[] = [];
  for (let i = 1; i <= JUMLAH_BARIS_KOP; i++) baris.push(bacaNilai(`kop_baris_${i}`));
  const logo = getDb().prepare("SELECT nilai FROM pengaturan_umum WHERE kunci = 'logo'").get() as { nilai: string } | undefined;
  return {
    baris,
    logo: logo?.nilai ?? null,
    kota: bacaNilai("kota"),
    jenis_lingkungan: bacaNilai("jenis_lingkungan") === "RW" ? "RW" : "RT",
    nama_ketua_rt: bacaNilai("nama_ketua_rt"),
    nama_ketua_rw: bacaNilai("nama_ketua_rw"),
  };
}

export function simpanKop(
  baris: string[],
  logo: string | null | undefined,
  tambahan: { kota: string; jenis_lingkungan: Lingkungan; nama_ketua_rt: string; nama_ketua_rw: string }
) {
  const db = getDb();
  const simpan = db.prepare("INSERT INTO pengaturan_umum (kunci, nilai) VALUES (?, ?) ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai");
  baris.forEach((teks, i) => simpan.run(`kop_baris_${i + 1}`, teks));
  simpan.run("kota", tambahan.kota);
  simpan.run("jenis_lingkungan", tambahan.jenis_lingkungan);
  simpan.run("nama_ketua_rt", tambahan.nama_ketua_rt);
  simpan.run("nama_ketua_rw", tambahan.nama_ketua_rw);
  if (logo === null) db.prepare("DELETE FROM pengaturan_umum WHERE kunci = 'logo'").run();
  else if (logo !== undefined) simpan.run("logo", logo);
}

// Memeriksa logo: data URL gambar PNG, JPG, atau WebP, tidak lebih dari batas ukuran
export function cekLogo(dataUrl: string): string | null {
  const cocok = /^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!cocok) return "Format logo tidak dikenali.";
  if (!TIPE_LOGO.includes(cocok[1])) return "Logo harus berformat PNG, JPG, atau WebP.";
  const bytes = Math.floor((cocok[2].length * 3) / 4);
  if (bytes > BATAS_LOGO_BYTE) return "Ukuran logo maksimal 500 KB.";
  return null;
}
