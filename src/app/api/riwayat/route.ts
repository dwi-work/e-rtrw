import { wajibIzin } from "@/lib/izin";
// GET /api/riwayat: daftar perubahan data, terbaru di atas (hanya admin dan ketua RT)
import { getDb } from "@/lib/database";
import { wajibLogin } from "@/lib/auth";

export async function GET() {
  const hasil = await wajibIzin("riwayat.lihat");
  if ("respons" in hasil) return hasil.respons;

  const daftar = getDb()
    .prepare(
      `SELECT r.id, r.waktu, r.aksi, r.tabel, p.nama AS pengguna
       FROM riwayat_perubahan r
       JOIN pengguna p ON p.id = r.pengguna_id
       ORDER BY r.id DESC
       LIMIT 200`
    )
    .all();

  return Response.json({ riwayat: daftar });
}
