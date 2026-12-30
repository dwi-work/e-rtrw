// Dipanggil sekali saat server Next.js dinyalakan (npm run dev atau npm start).
// Database dibuat, lalu backup otomatis dijalankan bila sudah 7 hari sejak backup terakhir.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getDb } = await import("@/lib/database");
    const { backupOtomatisJikaPerlu } = await import("@/lib/backup");
    getDb();

    const cekBackup = () => {
      try {
        backupOtomatisJikaPerlu();
      } catch (error) {
        console.error("Backup otomatis gagal:", error);
      }
    };
    cekBackup();
    // Cek setiap 6 jam (backup baru dibuat kalau sudah lewat 7 hari)
    setInterval(cekBackup, 6 * 60 * 60 * 1000);
  }
}
