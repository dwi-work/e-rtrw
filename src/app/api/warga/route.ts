import { wajibIzin } from "@/lib/izin";
// GET /api/warga?q=...: daftar warga, bisa dicari berdasarkan nama, blok/nomor rumah, atau nomor KK.
// POST /api/warga: tambah warga (sekretaris, ketua RT, dan admin). Setiap tambah dicatat di riwayat.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { cekDataWarga, rapikanDataWarga } from "@/lib/validasi-warga";
import { catatRiwayat } from "@/lib/riwayat";

// Mengubah karakter khusus LIKE (%, _, \) menjadi karakter biasa
function escapeLike(teks: string) {
  return teks.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function GET(request: Request) {
  const hasil = await wajibIzin("warga.lihat");
  if ("respons" in hasil) return hasil.respons;

  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (q.length > 100) return jawabanError(400, "Kata pencarian terlalu panjang.");

  const kolom = "id, nama, blok_rumah, nomor_kk, nik, nomor_hp, status_tinggal, tanggal_lahir, jenis_kelamin";
  const db = getDb();
  const daftar = q
    ? db
        .prepare(
          `SELECT ${kolom} FROM warga
           WHERE nama LIKE ? ESCAPE '\\' OR blok_rumah LIKE ? ESCAPE '\\' OR nomor_kk LIKE ? ESCAPE '\\'
           ORDER BY blok_rumah, nama`
        )
        .all(`%${escapeLike(q)}%`, `%${escapeLike(q)}%`, `%${escapeLike(q)}%`)
    : db.prepare(`SELECT ${kolom} FROM warga ORDER BY blok_rumah, nama`).all();

  return Response.json({ warga: daftar, jumlah: daftar.length });
}

export async function POST(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("warga.ubah");
  if ("respons" in hasil) return hasil.respons;

  let mentah: Record<string, unknown>;
  try {
    mentah = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const data = rapikanDataWarga(mentah);
  const pesan = cekDataWarga(data);
  if (pesan) return jawabanError(400, pesan);

  const db = getDb();
  db.exec("BEGIN");
  try {
    const hasilSimpan = db
      .prepare(
        `INSERT INTO warga (nama, blok_rumah, nomor_kk, nik, nomor_hp, status_tinggal, tanggal_lahir, jenis_kelamin)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(data.nama, data.blok_rumah, data.nomor_kk, data.nik, data.nomor_hp, data.status_tinggal, data.tanggal_lahir, data.jenis_kelamin);
    catatRiwayat(hasil.pengguna.id, `Menambah data warga: ${data.nama}`, "warga");
    db.exec("COMMIT");
    return Response.json({ pesan: "Data warga berhasil ditambahkan.", id: Number(hasilSimpan.lastInsertRowid) }, { status: 201 });
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
