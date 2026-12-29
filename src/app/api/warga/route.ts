// GET /api/warga?q=...: daftar warga, bisa dicari berdasarkan nama, blok/nomor rumah, atau nomor KK.
// Semua peran yang sudah login boleh melihat (PRD bagian 4).
import { getDb } from "@/lib/database";
import { jawabanError, wajibLogin } from "@/lib/auth";

// Mengubah karakter khusus LIKE (%, _, \) menjadi karakter biasa
function escapeLike(teks: string) {
  return teks.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function GET(request: Request) {
  const hasil = await wajibLogin();
  if ("respons" in hasil) return hasil.respons;

  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (q.length > 100) return jawabanError(400, "Kata pencarian terlalu panjang.");

  const db = getDb();
  const daftar = q
    ? db
        .prepare(
          `SELECT id, nama, blok_rumah, nomor_kk, nomor_hp, status_tinggal
           FROM warga
           WHERE nama LIKE ? ESCAPE '\\' OR blok_rumah LIKE ? ESCAPE '\\' OR nomor_kk LIKE ? ESCAPE '\\'
           ORDER BY blok_rumah, nama`
        )
        .all(`%${escapeLike(q)}%`, `%${escapeLike(q)}%`, `%${escapeLike(q)}%`)
    : db
        .prepare(
          `SELECT id, nama, blok_rumah, nomor_kk, nomor_hp, status_tinggal
           FROM warga ORDER BY blok_rumah, nama`
        )
        .all();

  return Response.json({ warga: daftar, jumlah: daftar.length });
}
