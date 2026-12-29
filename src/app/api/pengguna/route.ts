// GET /api/pengguna: daftar akun pengurus (admin)
// POST /api/pengguna: buat akun baru (admin). Akun baru wajib ganti password saat pertama masuk.
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson } from "@/lib/auth";
import { wajibIzin } from "@/lib/izin";
import { catatRiwayat } from "@/lib/riwayat";
import { MIN_PASSWORD } from "@/lib/password";

const PERAN_BOLEH = ["admin", "ketua_rt", "sekretaris", "bendahara"];
const NAMA_PERAN_SINGKAT: Record<string, string> = { admin: "Ketua RW (Admin)", ketua_rt: "Ketua RT", sekretaris: "Sekretaris", bendahara: "Bendahara" };

export async function GET() {
  const hasil = await wajibIzin("pengguna.kelola");
  if ("respons" in hasil) return hasil.respons;
  const daftar = getDb()
    .prepare("SELECT id, username, nama, peran, perlu_ganti_password FROM pengguna ORDER BY id")
    .all();
  return Response.json({ pengguna: daftar });
}

export async function POST(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;
  const hasil = await wajibIzin("pengguna.kelola");
  if ("respons" in hasil) return hasil.respons;

  let data: { username?: unknown; nama?: unknown; peran?: unknown; password?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const username = String(data.username ?? "").trim().toLowerCase();
  const nama = String(data.nama ?? "").trim();
  const peran = String(data.peran ?? "");
  const password = String(data.password ?? "");

  if (!/^[a-z0-9_]{3,30}$/.test(username)) return jawabanError(400, "Username 3-30 karakter: huruf kecil, angka, atau garis bawah.");
  if (!nama || nama.length > 60) return jawabanError(400, "Nama wajib diisi (maksimal 60 karakter).");
  if (!PERAN_BOLEH.includes(peran)) return jawabanError(400, "Peran tidak valid.");
  if (password.length < MIN_PASSWORD) return jawabanError(400, `Password minimal ${MIN_PASSWORD} karakter.`);

  const db = getDb();
  if (db.prepare("SELECT 1 FROM pengguna WHERE username = ?").get(username)) {
    return jawabanError(409, "Username sudah dipakai.");
  }

  db.exec("BEGIN");
  try {
    const simpan = db
      .prepare("INSERT INTO pengguna (username, password_hash, peran, nama, perlu_ganti_password) VALUES (?, ?, ?, ?, 1)")
      .run(username, bcrypt.hashSync(password, 10), peran, nama);
    catatRiwayat(hasil.pengguna.id, `Menambah akun ${nama} (${NAMA_PERAN_SINGKAT[peran]})`, "pengguna");
    db.exec("COMMIT");
    return Response.json({ pesan: "Akun berhasil dibuat.", id: Number(simpan.lastInsertRowid) }, { status: 201 });
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
