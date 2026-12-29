import { wajibIzin } from "@/lib/izin";
// GET /api/surat/[id]: isi lengkap satu surat untuk dicetak
import { getDb } from "@/lib/database";
import { jawabanError, wajibLogin } from "@/lib/auth";
import { KETERANGAN_JENIS } from "@/lib/surat";
import { catatRiwayat } from "@/lib/riwayat";

import { NAMA_JENIS_SURAT } from "@/lib/validasi-pengaturan";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const hasil = await wajibIzin("surat.lihat");
  if ("respons" in hasil) return hasil.respons;

  const { id } = await params;
  const surat = getDb()
    .prepare(
      `SELECT s.id, s.nomor_surat, s.jenis_surat, s.tanggal_dibuat, s.penanda_tangan,
              w.nama, w.blok_rumah, w.nik, w.nomor_kk
       FROM surat s JOIN warga w ON w.id = s.warga_id WHERE s.id = ?`
    )
    .get(Number(id)) as
    | { id: number; nomor_surat: string; jenis_surat: string; tanggal_dibuat: string; penanda_tangan: string; nama: string; blok_rumah: string; nik: string | null; nomor_kk: string }
    | undefined;
  if (!surat) return jawabanError(404, "Surat tidak ditemukan.");

  return Response.json({
    ...surat,
    nama_jenis: NAMA_JENIS_SURAT[surat.jenis_surat] ?? surat.jenis_surat,
    keterangan: KETERANGAN_JENIS[surat.jenis_surat] ?? "",
  });
}

// DELETE /api/surat/[id]: hapus surat (hanya admin dan ketua RT). Dicatat di riwayat.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const hasil = await wajibIzin("surat.hapus");
  if ("respons" in hasil) return hasil.respons;

  const { id } = await params;
  const db = getDb();
  const surat = db
    .prepare("SELECT s.nomor_surat, s.jenis_surat, w.nama FROM surat s JOIN warga w ON w.id = s.warga_id WHERE s.id = ?")
    .get(Number(id)) as { nomor_surat: string; jenis_surat: string; nama: string } | undefined;
  if (!surat) return jawabanError(404, "Surat tidak ditemukan.");

  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM surat WHERE id = ?").run(Number(id));
    catatRiwayat(hasil.pengguna.id, `Menghapus ${NAMA_JENIS_SURAT[surat.jenis_surat] ?? surat.jenis_surat} ${surat.nomor_surat} untuk ${surat.nama}`, "surat");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return Response.json({ pesan: "Surat berhasil dihapus." });
}
