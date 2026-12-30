// GET /api/backup/info: status backup otomatis dan jumlah salinan yang tersimpan
import { jawabanError } from "@/lib/auth";
import { wajibIzin } from "@/lib/izin";
import { infoBackup } from "@/lib/backup";

export async function GET() {
  const hasil = await wajibIzin("backup.unduh");
  if ("respons" in hasil) return hasil.respons;
  return Response.json(infoBackup());
}
