// Backup database (Tahap 13): salinan otomatis tiap 7 hari, 8 salinan terakhir disimpan,
// dan unduh manual. Salinan dibuat dengan VACUUM INTO sehingga aman walau aplikasi sedang dipakai.
import fs from "node:fs";
import path from "node:path";
import { getDb } from "@/lib/database";

const FOLDER_BACKUP = path.join(process.cwd(), "data", "backup");
export const JUMLAH_DISIMPAN = 8;
const JEDA_OTOMATIS_MS = 7 * 24 * 60 * 60 * 1000;
const KUNCI_TERAKHIR = "backup_otomatis_terakhir";

// Membuat satu salinan database, mengembalikan lokasi filenya
export function buatSalinan(jenis: "otomatis" | "manual"): string {
  fs.mkdirSync(FOLDER_BACKUP, { recursive: true });
  const stempel = new Date().toISOString().replace(/[:.]/g, "-");
  const lokasi = path.join(FOLDER_BACKUP, `backup-${jenis}-${stempel}.db`);
  // Nama file dibuat sendiri (tanpa input pengguna), jadi aman dimasukkan ke perintah SQL
  getDb().exec(`VACUUM INTO '${lokasi}'`);
  return lokasi;
}

// Menghapus salinan lama, hanya JUMLAH_DISIMPAN yang paling baru yang disimpan
export function bersihkanLama() {
  if (!fs.existsSync(FOLDER_BACKUP)) return;
  const berkas = fs
    .readdirSync(FOLDER_BACKUP)
    .filter((n) => n.startsWith("backup-") && n.endsWith(".db"))
    .map((n) => ({ nama: n, waktu: fs.statSync(path.join(FOLDER_BACKUP, n)).mtimeMs }))
    .sort((a, b) => b.waktu - a.waktu);
  for (const lama of berkas.slice(JUMLAH_DISIMPAN)) {
    fs.unlinkSync(path.join(FOLDER_BACKUP, lama.nama));
  }
}

// Dipanggil berkala dari instrumentation.ts. Hanya membuat backup kalau sudah 7 hari sejak yang terakhir.
export function backupOtomatisJikaPerlu(paksa = false): string | null {
  const db = getDb();
  const terakhir = db.prepare("SELECT nilai FROM pengaturan_umum WHERE kunci = ?").get(KUNCI_TERAKHIR) as { nilai: string } | undefined;
  if (!paksa && terakhir && Date.now() - Date.parse(terakhir.nilai) < JEDA_OTOMATIS_MS) return null;

  const lokasi = buatSalinan("otomatis");
  db.prepare("INSERT INTO pengaturan_umum (kunci, nilai) VALUES (?, ?) ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai")
    .run(KUNCI_TERAKHIR, new Date().toISOString());
  bersihkanLama();
  return path.basename(lokasi);
}

// Informasi untuk halaman pengaturan backup
export function infoBackup() {
  const db = getDb();
  const terakhir = db.prepare("SELECT nilai FROM pengaturan_umum WHERE kunci = ?").get(KUNCI_TERAKHIR) as { nilai: string } | undefined;
  const jumlah = fs.existsSync(FOLDER_BACKUP)
    ? fs.readdirSync(FOLDER_BACKUP).filter((n) => n.startsWith("backup-") && n.endsWith(".db")).length
    : 0;
  return { backup_otomatis_terakhir: terakhir?.nilai ?? null, jumlah_tersimpan: jumlah, jumlah_maksimal: JUMLAH_DISIMPAN };
}
