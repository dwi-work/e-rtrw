# Data RT/RW

Aplikasi pencatatan untuk pengurus RT/RW: data warga, iuran bulanan, surat pengantar dengan nomor otomatis, hak akses per peran, dan backup database.

## Yang perlu disiapkan

- **Node.js versi terbaru** (unduh dari https://nodejs.org, pilih versi LTS atau yang lebih baru).
- Browser (Chrome, Edge, atau Firefox).
- Koneksi internet untuk pertama kali (untuk mengunduh paket dan font).

## Cara menjalankan (pertama kali)

1. Buka terminal di folder project ini (di Windows: klik kanan folder, pilih "Open in Terminal").
2. Jalankan perintah ini (cukup sekali):
   ```
   npm install
   ```
3. Jalankan aplikasi:
   ```
   npm run dev
   ```
4. Tunggu sampai muncul tulisan `Ready`, lalu buka `http://localhost:3000` di browser.
5. Saat pertama kali dijalankan, aplikasi otomatis membuat database dan data contoh di folder `data/`.

Untuk menghentikan aplikasi, tekan `Ctrl+C` di terminal.

## Akun contoh (wajib diganti)

| Username | Peran | Password awal |
|---|---|---|
| `admin` | Developer (akun pengembang, semua izin) | `1234` |
| `ketua_rt` | Ketua RT | `ketuart2026` |
| `sekretaris` | Sekretaris | `sekretaris2026` |
| `bendahara` | Bendahara | `bendahara2026` |

**Penting:** password di atas hanya untuk pengecekan. Setelah aplikasi selesai dicek:
1. Masuk sebagai `admin`, buka **Pengaturan > Pengguna**, lalu klik **Edit** pada tiap akun dan isi **Password baru**.
2. Akun yang password-nya diubah akan diminta mengganti password saat masuk berikutnya.
3. Hapus akun contoh yang tidak dipakai.

## Pengaturan awal aplikasi

Setelah masuk sebagai admin atau ketua RT:
- **Pengaturan > Kop**: isi 4 baris kop surat, unggah logo, pilih lingkungan (RT atau RW), isi nama kota, dan nama ketua RT/RW.
- **Pengaturan > Surat**: atur penanda tangan dan format nomor tiap jenis surat.
- **Pengaturan > Hak Akses** (khusus admin): atur izin tiap peran.
- **Pengaturan > Backup**: unduh backup berkala ke tempat aman.

## Backup

- Salinan database dibuat otomatis setiap 7 hari di folder `data/backup/` (8 salinan terakhir disimpan).
- Untuk menyimpan salinan di luar komputer, buka **Pengaturan > Backup** lalu klik **Unduh backup sekarang**. Simpan file itu di flashdisk atau Google Drive.
- Untuk memulihkan: hentikan aplikasi (`Ctrl+C`), ganti file `data/data-rtrw.db` dengan salinan backup, lalu jalankan `npm run dev` lagi.

## Menyiapkan untuk produksi

Untuk versi siap pakai (lebih cepat dan stabil), jalankan:
```
npm run build
npm start
```

## Masalah yang sering muncul

- **Muncul peringatan `ERESOLVE` saat `npm install`.** Itu hanya peringatan soal versi paket ESLint dan tidak menghalangi aplikasi berjalan.
- **Muncul "Slow filesystem" saat `npm run dev`.** Itu hanya informasi. Kalau folder proyek ada di drive jaringan, aplikasi bisa terasa lambat.
- **Halaman tidak bisa dibuka setelah pindah folder.** Jalankan `npm install` lagi di folder baru.
- **Lupa password admin.** Hentikan aplikasi, hapus folder `data/` (semua data akan hilang), lalu jalankan ulang. Sebaiknya pulihkan dari backup dulu.

## Struktur singkat

- `src/app/` : halaman dan API.
- `src/lib/` : aturan data, izin, login, dan backup.
- `src/components/` : komponen tampilan yang dipakai ulang.
- `data/` : database dan backup (dibuat otomatis, tidak diunggah ke GitHub).

Dokumen rancangan lengkap ada di `PRD.md`, dan rencana tahap pengerjaan ada di `TAHAP.md`.
