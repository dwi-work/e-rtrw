import { wajibIzin } from "@/lib/izin";
// GET /api/surat/jenis: daftar jenis surat untuk formulir pembuatan surat.
// Hanya berisi nama jenis (tanpa penanda tangan dan format), jadi boleh dilihat peran yang membuat surat.
import { getDb } from "@/lib/database";
import { wajibLogin } from "@/lib/auth";
import { NAMA_JENIS_SURAT } from "@/lib/validasi-pengaturan";

export async function GET() {
  const hasil = await wajibIzin("surat.buat");
  if ("respons" in hasil) return hasil.respons;

  const daftar = getDb()
    .prepare("SELECT jenis_surat FROM pengaturan_surat ORDER BY id")
    .all() as { jenis_surat: string }[];

  return Response.json({
    jenis: daftar.map((d) => ({ jenis_surat: d.jenis_surat, nama: NAMA_JENIS_SURAT[d.jenis_surat] ?? d.jenis_surat })),
  });
}
