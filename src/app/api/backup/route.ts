// GET /api/backup: unduh salinan database sekarang (izin backup.unduh)
import fs from "node:fs";
import { getDb } from "@/lib/database";
import { wajibIzin } from "@/lib/izin";
import { catatRiwayat } from "@/lib/riwayat";
import { bersihkanLama, buatSalinan } from "@/lib/backup";

export async function GET() {
  const hasil = await wajibIzin("backup.unduh");
  if ("respons" in hasil) return hasil.respons;

  const lokasi = buatSalinan("manual");
  const isi = fs.readFileSync(lokasi);
  bersihkanLama();
  catatRiwayat(hasil.pengguna.id, "Mengunduh backup database", "backup");

  const nama = `backup-rtrw-${new Date().toISOString().slice(0, 10)}.db`;
  return new Response(isi, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${nama}"`,
    },
  });
}
