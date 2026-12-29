// GET /api/pengaturan: lihat pengaturan surat (hanya admin dan ketua RT).
// Ubah pengaturan (PUT) dikerjakan di Tahap 10.
import { getDb } from "@/lib/database";
import { wajibLogin } from "@/lib/auth";

export async function GET() {
  const hasil = await wajibLogin(["admin", "ketua_rt"]);
  if ("respons" in hasil) return hasil.respons;

  const daftar = getDb()
    .prepare("SELECT jenis_surat, penanda_tangan, format_nomor FROM pengaturan_surat ORDER BY jenis_surat")
    .all();
  return Response.json({ pengaturan: daftar });
}
