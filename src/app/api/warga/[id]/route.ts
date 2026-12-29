import { wajibIzin } from "@/lib/izin";
// PUT /api/warga/[id]: ubah data warga (sekretaris, ketua RT, dan admin). Setiap ubah dicatat di riwayat.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { cekDataWarga, rapikanDataWarga } from "@/lib/validasi-warga";
import { catatRiwayat } from "@/lib/riwayat";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("warga.ubah");
  if ("respons" in hasil) return hasil.respons;

  const { id } = await params;
  const idAngka = Number(id);
  if (!Number.isInteger(idAngka) || idAngka <= 0) return jawabanError(400, "ID warga tidak valid.");

  const db = getDb();
  const ada = db.prepare("SELECT id FROM warga WHERE id = ?").get(idAngka);
  if (!ada) return jawabanError(404, "Data warga tidak ditemukan.");

  let mentah: Record<string, unknown>;
  try {
    mentah = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const data = rapikanDataWarga(mentah);
  const pesan = cekDataWarga(data);
  if (pesan) return jawabanError(400, pesan);

  db.exec("BEGIN");
  try {
    db.prepare(
      `UPDATE warga SET nama = ?, blok_rumah = ?, nomor_kk = ?, nik = ?, nomor_hp = ?,
         status_tinggal = ?, tanggal_lahir = ?, jenis_kelamin = ?
       WHERE id = ?`
    ).run(data.nama, data.blok_rumah, data.nomor_kk, data.nik, data.nomor_hp, data.status_tinggal, data.tanggal_lahir, data.jenis_kelamin, idAngka);
    catatRiwayat(hasil.pengguna.id, `Mengubah data warga: ${data.nama}`, "warga");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return Response.json({ pesan: "Data warga berhasil diperbarui." });
}
