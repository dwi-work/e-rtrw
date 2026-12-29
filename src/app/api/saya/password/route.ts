// PUT /api/saya/password: ganti password sendiri (dipakai saat wajib ganti password atau ingin ganti)
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, penggunaSaatIni } from "@/lib/auth";
import { catatRiwayat } from "@/lib/riwayat";
import { MIN_PASSWORD } from "@/lib/password";

export async function PUT(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const pengguna = await penggunaSaatIni();
  if (!pengguna) return jawabanError(401, "Silakan masuk terlebih dahulu.");

  let data: { password_lama?: unknown; password_baru?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }
  const lama = String(data.password_lama ?? "");
  const baru = String(data.password_baru ?? "");

  const db = getDb();
  const akun = db.prepare("SELECT password_hash FROM pengguna WHERE id = ?").get(pengguna.id) as { password_hash: string };
  if (!bcrypt.compareSync(lama, akun.password_hash)) return jawabanError(400, "Password lama tidak sesuai.");
  if (baru.length < MIN_PASSWORD) return jawabanError(400, `Password baru minimal ${MIN_PASSWORD} karakter.`);
  if (baru === lama) return jawabanError(400, "Password baru harus berbeda dari password lama.");

  db.exec("BEGIN");
  try {
    db.prepare("UPDATE pengguna SET password_hash = ?, perlu_ganti_password = 0 WHERE id = ?").run(bcrypt.hashSync(baru, 10), pengguna.id);
    catatRiwayat(pengguna.id, "Mengganti password sendiri", "pengguna");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return Response.json({ pesan: "Password berhasil diganti." });
}
