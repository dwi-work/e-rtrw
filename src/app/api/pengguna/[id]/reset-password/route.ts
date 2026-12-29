// POST /api/pengguna/[id]/reset-password: buat password sementara (admin).
// Password ditampilkan sekali. Pengguna wajib menggantinya saat masuk berikutnya, dan sesi lamanya dihapus.
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/database";
import { jawabanError } from "@/lib/auth";
import { wajibIzin } from "@/lib/izin";
import { catatRiwayat } from "@/lib/riwayat";
import { buatPasswordSementara } from "@/lib/password";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const hasil = await wajibIzin("pengguna.kelola");
  if ("respons" in hasil) return hasil.respons;

  const { id } = await params;
  const db = getDb();
  const akun = db.prepare("SELECT id, nama FROM pengguna WHERE id = ?").get(Number(id)) as { id: number; nama: string } | undefined;
  if (!akun) return jawabanError(404, "Akun tidak ditemukan.");

  const sementara = buatPasswordSementara();
  db.exec("BEGIN");
  try {
    db.prepare("UPDATE pengguna SET password_hash = ?, perlu_ganti_password = 1 WHERE id = ?").run(bcrypt.hashSync(sementara, 10), akun.id);
    db.prepare("DELETE FROM sesi WHERE pengguna_id = ?").run(akun.id);
    catatRiwayat(hasil.pengguna.id, `Mereset password ${akun.nama}`, "pengguna");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return Response.json({ pesan: "Password sementara dibuat.", password_sementara: sementara });
}
