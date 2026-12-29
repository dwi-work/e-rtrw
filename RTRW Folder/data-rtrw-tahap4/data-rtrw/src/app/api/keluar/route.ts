// POST /api/keluar: logout, menghapus sesi dan cookie
import { cookies } from "next/headers";
import { hapusSesi, NAMA_COOKIE, pastikanJson } from "@/lib/auth";

export async function POST(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const jar = await cookies();
  hapusSesi(jar.get(NAMA_COOKIE)?.value);
  jar.delete(NAMA_COOKIE);

  return Response.json({ pesan: "Anda sudah keluar." });
}
