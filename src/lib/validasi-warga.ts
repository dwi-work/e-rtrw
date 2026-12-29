// Aturan isian data warga (Tahap 5). Dipakai di API tambah dan ubah.
// Mengembalikan pesan error pertama yang ditemukan, atau null kalau sudah benar.

export type DataWarga = {
  nama: string;
  blok_rumah: string;
  nomor_kk: string;
  nik: string | null;
  nomor_hp: string | null;
  status_tinggal: "tetap" | "kontrak" | "pindah";
  tanggal_lahir: string | null;
  jenis_kelamin: "L" | "P" | null;
};

const STATUS_BOLEH = ["tetap", "kontrak", "pindah"];
const ANGKA_SAJA = /^\d+$/;

// Mengambil isian mentah dari request dan merapikannya (spasi dibuang, kosong jadi null)
export function rapikanDataWarga(mentah: Record<string, unknown>): DataWarga {
  const teks = (v: unknown) => {
    const s = String(v ?? "").trim();
    return s === "" ? null : s;
  };
  return {
    nama: String(mentah.nama ?? "").trim(),
    blok_rumah: String(mentah.blok_rumah ?? "").trim(),
    nomor_kk: String(mentah.nomor_kk ?? "").trim(),
    nik: teks(mentah.nik),
    nomor_hp: teks(mentah.nomor_hp),
    status_tinggal: (teks(mentah.status_tinggal) ?? "tetap") as DataWarga["status_tinggal"],
    tanggal_lahir: teks(mentah.tanggal_lahir),
    jenis_kelamin: teks(mentah.jenis_kelamin) as DataWarga["jenis_kelamin"],
  };
}

export function cekDataWarga(d: DataWarga): string | null {
  if (!d.nama) return "Nama wajib diisi.";
  if (!d.blok_rumah) return "Blok/nomor rumah wajib diisi.";
  if (!d.nomor_kk) return "Nomor KK wajib diisi.";
  if (!ANGKA_SAJA.test(d.nomor_kk) || d.nomor_kk.length !== 16) {
    return "Nomor KK harus 16 digit angka.";
  }
  if (d.nik !== null && (!ANGKA_SAJA.test(d.nik) || d.nik.length !== 16)) {
    return "NIK harus 16 digit angka, atau dikosongkan.";
  }
  if (d.nomor_hp !== null && !ANGKA_SAJA.test(d.nomor_hp)) {
    return "Nomor HP hanya boleh angka.";
  }
  if (!STATUS_BOLEH.includes(d.status_tinggal)) {
    return "Status tinggal tidak valid.";
  }
  if (d.tanggal_lahir !== null && !/^\d{4}-\d{2}-\d{2}$/.test(d.tanggal_lahir)) {
    return "Tanggal lahir harus berformat tahun-bulan-tanggal.";
  }
  if (d.jenis_kelamin !== null && d.jenis_kelamin !== "L" && d.jenis_kelamin !== "P") {
    return "Jenis kelamin tidak valid.";
  }
  return null;
}
