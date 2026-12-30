// PUT /api/pengguna/[id]: ubah nama, peran, dan/atau password akun (admin).
// Kalau password diisi, pengguna wajib menggantinya saat masuk berikutnya dan sesi lamanya dihentikan.
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson } from "@/lib/auth";
import { wajibIzin } from "@/lib/izin";
import { catatRiwayat } from "@/lib/riwayat";
import { MIN_PASSWORD } from "@/lib/password";

const PERAN_BOLEH = ["admin", "ketua_rt", "sekretaris", "bendahara"];
const NAMA_PERAN_SINGKAT: Record<string, string> = { admin: "Developer", ketua_rt: "Ketua RT", sekretaris: "Sekretaris", bendahara: "Bendahara" };

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const salah = pastikanJson(request);
  if (salah) return salah;
  const hasil = await wajibIzin("pengguna.kelola");
  if ("respons" in hasil) return hasil.respons;

  const { id } = await params;
  const idAngka = Number(id);
  const db = getDb();
  const akun = db.prepare("SELECT id, nama, peran FROM pengguna WHERE id = ?").get(idAngka) as { id: number; nama: string; peran: string } | undefined;
  if (!akun) return jawabanError(404, "Akun tidak ditemukan.");

  let data: { nama?: unknown; peran?: unknown; password?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const nama = data.nama === undefined ? akun.nama : String(data.nama).trim();
  const peran = data.peran === undefined ? akun.peran : String(data.peran);
  const password = data.password === undefined || data.password === null ? "" : String(data.password);

  if (!nama || nama.length > 60) return jawabanError(400, "Nama wajib diisi (maksimal 60 karakter).");
  if (!PERAN_BOLEH.includes(peran)) return jawabanError(400, "Peran tidak valid.");
  if (password !== "" && password.length < MIN_PASSWORD) return jawabanError(400, `Password baru minimal ${MIN_PASSWORD} karakter.`);

  // Jangan sampai tidak ada admin sama sekali
  if (akun.peran === "admin" && peran !== "admin") {
    const jumlahAdmin = (db.prepare("SELECT COUNT(*) AS n FROM pengguna WHERE peran = 'admin'").get() as { n: number }).n;
    if (jumlahAdmin <= 1) return jawabanError(400, "Minimal harus ada satu akun admin.");
  }

  db.exec("BEGIN");
  try {
    db.prepare("UPDATE pengguna SET nama = ?, peran = ? WHERE id = ?").run(nama, peran, idAngka);
    if (password !== "") {
      db.prepare("UPDATE pengguna SET password_hash = ?, perlu_ganti_password = 1 WHERE id = ?").run(bcrypt.hashSync(password, 10), idAngka);
      db.prepare("DELETE FROM sesi WHERE pengguna_id = ?").run(idAngka);
      catatRiwayat(hasil.pengguna.id, `Mengubah password ${nama}`, "pengguna");
    }
    if (peran !== akun.peran) {
      catatRiwayat(hasil.pengguna.id, `Mengubah peran ${nama} dari ${NAMA_PERAN_SINGKAT[akun.peran]} menjadi ${NAMA_PERAN_SINGKAT[peran]}`, "pengguna");
    } else if (nama !== akun.nama) {
      catatRiwayat(hasil.pengguna.id, `Mengubah nama akun ${akun.nama} menjadi ${nama}`, "pengguna");
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return Response.json({ pesan: "Akun berhasil diperbarui." });
}
