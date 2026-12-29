// POST /api/masuk: login dengan username dan password
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getDb } from "@/lib/database";
import { buatSesi, jawabanError, NAMA_COOKIE, pastikanJson, passwordAwalMasihDipakai } from "@/lib/auth";

export async function POST(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  let data: { username?: unknown; password?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const username = String(data.username ?? "").trim();
  const password = String(data.password ?? "");
  if (!username || !password) return jawabanError(400, "Username dan password wajib diisi.");

  const baris = getDb()
    .prepare("SELECT id, username, password_hash, peran, nama, perlu_ganti_password FROM pengguna WHERE username = ?")
    .get(username) as
    | { id: number; username: string; password_hash: string; peran: string; nama: string; perlu_ganti_password: number }
    | undefined;

  // Pesan sama untuk username salah dan password salah
  if (!baris || !bcrypt.compareSync(password, baris.password_hash)) {
    return jawabanError(401, "Username atau password salah.");
  }

  const { token, kedaluwarsa } = buatSesi(baris.id);
  const jar = await cookies();
  jar.set(NAMA_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: kedaluwarsa,
    secure: process.env.NODE_ENV === "production",
  });

  return Response.json({
    pengguna: {
      id: baris.id,
      username: baris.username,
      peran: baris.peran,
      nama: baris.nama,
      perlu_ganti_password: Number(baris.perlu_ganti_password) === 1,
    },
    peringatanPasswordAwal: passwordAwalMasihDipakai(baris.id),
  });
}
