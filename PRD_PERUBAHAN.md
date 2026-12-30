# Perubahan PRD selama pengerjaan

Dokumen ini mencatat fitur yang ditambahkan atau diubah di luar `PRD.md` awal. Gabungkan ke `PRD.md` sebelum dipakai untuk pengembangan berikutnya.

## Bagian 3 (Stack)
- Komponen: **shadcn/ui tidak dipakai**. Tampilan dibuat dengan Tailwind dan komponen sendiri (`modal`, `navigasi`, `form-*`).
- Dependensi aktual: Next.js, React, Tailwind, lucide-react, Recharts, bcryptjs, sonner (disiapkan untuk notifikasi).
- Gaya bersama ada di `src/lib/gaya.ts`.

## Bagian 4 (Peran)
- Hak akses kini **bisa diatur** oleh admin per peran (Pengaturan > Hak Akses), bukan tetap.
- Admin disebut **Developer** (akun pengembang aplikasi), bukan Ketua RW.
- Ketua RW belum punya peran sendiri. Bisa ditambahkan sebagai peran baru bila diperlukan.
- Admin mengelola akun pengurus (tambah, ubah nama dan peran, ubah password) di Pengaturan > Pengguna.

## Bagian 5 (Fitur)
- **Surat**: tambah fitur hapus surat (izin khusus), serta kolom "a.n. ketua" yang bisa diatur izinnya.
- **Kop dan logo surat**: logo (PNG, JPG, WebP, maks. 500 KB), 4 baris kop, pilihan lingkungan RT atau RW, nama kota, dan nama ketua RT/RW.
- **Cetak surat**: format A4 di halaman terpisah (`/cetak/[id]`) tanpa sidebar.
- **Pengaturan**: dibagi dalam tab Kop, Surat, Pengguna, Hak Akses, dan Backup.
- **Ganti password**: pengguna yang password-nya direset atau diubah admin wajib mengganti password saat masuk berikutnya.
- **Backup**: backup otomatis tiap 7 hari, 8 salinan disimpan, unduh manual lewat Pengaturan > Backup.

## Bagian 6 (Struktur data)
Tabel baru:
- `pengaturan_umum` (`kunci`, `nilai`): kop surat, logo, kota, lingkungan, nama ketua, waktu backup terakhir, dan penanda versi hak akses.
- `hak_akses` (`peran`, `izin`): izin per peran. Admin tidak disimpan di sini, karena selalu punya semua izin.

Kolom baru:
- `pengguna.perlu_ganti_password` (0 atau 1).

## Bagian 7 (API)
API tambahan:
- `GET /api/kop`, `PUT /api/kop`
- `GET /api/surat/jenis`, `GET /api/surat/[id]`, `DELETE /api/surat/[id]`
- `POST /api/iuran/pembayaran`, `PUT /api/iuran/tagihan`
- `GET /api/beranda`
- `GET /api/pengguna`, `POST /api/pengguna`, `PUT /api/pengguna/[id]`, `POST /api/pengguna/[id]/reset-password`
- `PUT /api/saya/password`
- `GET /api/hak-akses`, `PUT /api/hak-akses`
- `GET /api/backup`, `GET /api/backup/info`, `POST /api/backup/otomatis`

## Bagian 8 (Data contoh)
- Akun contoh: `admin` (Developer), `ketua_rt`, `sekretaris`, `bendahara`. Semua password contoh harus diganti.

## Bagian 9 (Di luar versi ini)
Masih belum dibuat:
- Restore backup dari dalam aplikasi.
- Nonaktifkan akun.
- Iuran insidental, akun warga, laporan lanjutan, impor data, surat lain (SKTM, SKU, dan seterusnya).

## Bagian 10 (Keamanan)
- Izin diperiksa di server untuk setiap permintaan, bukan hanya di tampilan.
- Sesi dihentikan saat password direset atau diubah admin.
- Backup disimpan di server tanpa dienkripsi. Simpan salinan unduhan di tempat yang aman.

## Bagian 11 (Kriteria selesai)
Tambahan:
- [ ] Setiap izin bisa diatur admin dan langsung berlaku.
- [ ] Backup otomatis dan manual berfungsi.
- [ ] Kop, logo, dan kota tercetak benar di surat A4.
