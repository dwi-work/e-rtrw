// Login, sesi, dan pembatasan peran.
// Sesi disimpan di tabel `sesi`. Yang disimpan di database adalah hash SHA-256 dari token,
// sehingga token asli hanya ada di cookie browser.

import crypto from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/database";

export const NAMA_COOKIE = "sesi_rtrw";
const LAMA_SESI_HARI = 7;

// Password awal akun admin (hanya untuk tahap pengecekan, wajib diganti)
export const PASSWORD_AWAL_ADMIN = "1234";

export type Peran = "admin" | "ketua_rt" | "sekretaris" | "bendahara";

export type Pengguna = {
  id: number;
  username: string;
  peran: Peran;
  nama: string;
  perlu_ganti_password: boolean;
};

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Membuat sesi baru untuk pengguna dan mengembalikan token asli untuk cookie
export function buatSesi(penggunaId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const kedaluwarsa = new Date(Date.now() + LAMA_SESI_HARI * 24 * 60 * 60 * 1000);
  getDb()
    .prepare("INSERT INTO sesi (id, pengguna_id, kedaluwarsa) VALUES (?, ?, ?)")
    .run(hashToken(token), penggunaId, kedaluwarsa.toISOString());
  return { token, kedaluwarsa };
}

// Mencari pengguna dari token. Sesi yang sudah lewat masa berlakunya dihapus.
export function cariPenggunaDariToken(token: string | undefined): Pengguna | null {
  if (!token) return null;
  const db = getDb();
  const id = hashToken(token);
  const baris = db
    .prepare(
      `SELECT p.id, p.username, p.peran, p.nama, p.perlu_ganti_password, s.kedaluwarsa
       FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id
       WHERE s.id = ?`
    )
    .get(id) as (Omit<Pengguna, "perlu_ganti_password"> & { kedaluwarsa: string; perlu_ganti_password: number }) | undefined;

  if (!baris) return null;
  if (new Date(baris.kedaluwarsa) < new Date()) {
    db.prepare("DELETE FROM sesi WHERE id = ?").run(id);
    return null;
  }
  return { id: baris.id, username: baris.username, peran: baris.peran, nama: baris.nama, perlu_ganti_password: Number(baris.perlu_ganti_password) === 1 };
}

// Menghapus sesi (dipakai saat logout)
export function hapusSesi(token: string | undefined) {
  if (!token) return;
  getDb().prepare("DELETE FROM sesi WHERE id = ?").run(hashToken(token));
}

// Mengambil pengguna yang sedang login dari cookie (untuk halaman server)
export async function penggunaSaatIni(): Promise<Pengguna | null> {
  const jar = await cookies();
  return cariPenggunaDariToken(jar.get(NAMA_COOKIE)?.value);
}

// True kalau akun admin masih memakai password awal
export function passwordAwalMasihDipakai(penggunaId: number): boolean {
  const baris = getDb()
    .prepare("SELECT username, password_hash FROM pengguna WHERE id = ?")
    .get(penggunaId) as { username: string; password_hash: string } | undefined;
  if (!baris || baris.username !== "admin") return false;
  // Pemeriksaan hash dilakukan di sini lewat bcrypt
  return bcrypt.compareSync(PASSWORD_AWAL_ADMIN, baris.password_hash);
}

// Respons error dalam format standar PRD: { "pesan": "..." }
export function jawabanError(status: number, pesan: string) {
  return Response.json({ pesan }, { status });
}

// Permintaan yang mengubah data wajib memakai Content-Type application/json
export function pastikanJson(request: Request): Response | null {
  const tipe = request.headers.get("content-type") ?? "";
  if (!tipe.includes("application/json")) {
    return jawabanError(415, "Permintaan harus berformat JSON.");
  }
  return null;
}

// Dipakai di route handler: kembalikan pengguna, atau respons error (401 / 403)
export async function wajibLogin(
  peranDiizinkan?: Peran[]
): Promise<{ pengguna: Pengguna } | { respons: Response }> {
  const pengguna = await penggunaSaatIni();
  if (!pengguna) {
    return { respons: jawabanError(401, "Silakan masuk terlebih dahulu.") };
  }
  if (peranDiizinkan && !peranDiizinkan.includes(pengguna.peran)) {
    return { respons: jawabanError(403, "Peran Anda tidak boleh mengakses fitur ini.") };
  }
  return { pengguna };
}
