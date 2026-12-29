// Aturan untuk tagihan iuran (Tahap 7)

// Mengubah teks menjadi bulan (1-12) dan tahun, atau null kalau tidak valid
export function cekBulanTahun(bulanMentah: unknown, tahunMentah: unknown): { bulan: number; tahun: number } | null {
  const bulan = Number(bulanMentah);
  const tahun = Number(tahunMentah);
  if (!Number.isInteger(bulan) || bulan < 1 || bulan > 12) return null;
  if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) return null;
  return { bulan, tahun };
}

// Nominal iuran: kosong (null) berarti kembali ke nominal standar, selain itu harus angka >= 0
export function cekNominal(mentah: unknown): { nilai: number | null; pesan: string | null } {
  if (mentah === null || mentah === "" || mentah === undefined) return { nilai: null, pesan: null };
  const angka = Number(mentah);
  if (!Number.isInteger(angka)) return { nilai: null, pesan: "Nominal harus berupa angka bulat." };
  if (angka < 0) return { nilai: null, pesan: "Nominal tidak boleh negatif." };
  return { nilai: angka, pesan: null };
}

export const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

// Daftar bulan berurutan mulai dari bulan dan tahun tertentu, misalnya Nov 2026 + 3 = Nov, Des, Jan
export function daftarBulan(bulanMulai: number, tahunMulai: number, jumlah: number) {
  const hasil: { bulan: number; tahun: number }[] = [];
  for (let i = 0; i < jumlah; i++) {
    const indeks = bulanMulai - 1 + i;
    hasil.push({ bulan: (indeks % 12) + 1, tahun: tahunMulai + Math.floor(indeks / 12) });
  }
  return hasil;
}

// Tanggal hari ini menurut zona waktu Indonesia (WIB), format YYYY-MM-DD
export function tanggalHariIni(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(new Date());
}
