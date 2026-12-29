// Pencatatan riwayat perubahan (Tahap 6).
// Setiap tambah atau ubah data menulis satu baris ke riwayat_perubahan.
// Pemanggilan ini harus berada di dalam transaksi yang sama dengan perubahan datanya.

import { getDb } from "@/lib/database";

export function catatRiwayat(penggunaId: number, aksi: string, tabel: string) {
  getDb()
    .prepare("INSERT INTO riwayat_perubahan (pengguna_id, aksi, tabel, waktu) VALUES (?, ?, ?, ?)")
    .run(penggunaId, aksi, tabel, new Date().toISOString());
}
