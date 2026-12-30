// POST /api/backup/otomatis: jalankan backup otomatis sekarang juga (izin backup.unduh)
import { wajibIzin } from "@/lib/izin";
import { backupOtomatisJikaPerlu } from "@/lib/backup";
import { catatRiwayat } from "@/lib/riwayat";

export async function POST() {
  const hasil = await wajibIzin("backup.unduh");
  if ("respons" in hasil) return hasil.respons;
  const nama = backupOtomatisJikaPerlu(true);
  catatRiwayat(hasil.pengguna.id, "Membuat backup otomatis", "backup");
  return Response.json({ pesan: "Backup otomatis dibuat.", berkas: nama });
}
