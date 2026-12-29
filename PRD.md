

# PRD · Sistem Informasi RT/RW

Dokumen ini menjelaskan kebutuhan aplikasi Sistem Informasi RT/RW. Simpan sebagai `PRD.md` di folder utama project. Setiap prompt pengembangan wajib membaca dokumen ini terlebih dahulu.

## 1. Ringkasan

Aplikasi web untuk mendigitalisasi administrasi RT/RW, meningkatkan pelayanan warga, dan mengelola kegiatan administrasi dalam satu sistem terintegrasi.

Aplikasi digunakan oleh Administrator, pengurus RW, pengurus RT, dan warga. Dapat dibuka melalui browser di laptop maupun HP tanpa perlu memasang aplikasi khusus.

Sistem mendukung beberapa RT dalam satu lingkungan RW dengan pembatasan akses berdasarkan wilayah dan jabatan pengguna.

## 2. Prinsip

- Satu proyek Sistem Informasi RT/RW menggunakan satu database SQLite.
- Database disimpan dalam satu file: `data/rt-rw.db`.
- Database dibuat otomatis saat aplikasi pertama kali dijalankan.
- Data contoh dibuat otomatis untuk membantu pengujian awal.
- Aplikasi berbasis web dan responsif.
- Halaman warga mengutamakan tampilan mobile-first mulai lebar layar 360px.
- Halaman administrator dan pengurus nyaman digunakan di laptop, tetapi tetap bisa diakses melalui HP.
- Antarmuka modern, sederhana, ringan, dan mudah dipahami.
- Kode harus mudah dibaca dan dipelihara oleh pemula.
- Nama fungsi dan variabel boleh menggunakan bahasa Indonesia jika membuat kode lebih mudah dipahami.
- Komentar kode singkat dan hanya diberikan pada bagian penting.
- Data pribadi warga harus dilindungi dan tidak ditampilkan kepada pengguna yang tidak berwenang.

## 3. Stack

| Bagian | Pilihan |
|---|---|
| Runtime | Node.js 24 |
| Framework | Next.js (App Router) + React + TypeScript |
| Tampilan | Tailwind CSS v4 |
| Ikon | lucide-react |
| Font | Plus Jakarta Sans |
| Komponen admin | shadcn-admin (Radix UI + Tailwind) |
| Tema | next-themes, mendukung mode terang dan gelap |
| Notifikasi | sonner |
| Grafik | Recharts |
| Database | SQLite bawaan Node.js (`node:sqlite`, `DatabaseSync`) |
| File database | `data/rt-rw.db` |
| Login | Email + password |
| Hash password | bcryptjs |
| Sesi | Tabel `sesi` dan token pada cookie httpOnly |
| Warna utama | Merah, menggunakan variabel `--primary` |

**Perintah dasar:**

- Instalasi: `npm install`
- Menjalankan pengembangan: `npm run dev`
- Build produksi: `npm run build`
- Menjalankan produksi: `npm run start`

Tidak membutuhkan instalasi database server terpisah.

## 4. Peran

Sistem memiliki enam peran pengguna:

1. **Administrator**
   - Mengelola akun pengguna, wilayah RT/RW, dan pengaturan aplikasi.
   - Mengatur hak akses pengguna.

2. **Ketua RW**
   - Memantau seluruh RT di bawah RW.
   - Melihat rekap data penduduk, surat, iuran, keuangan, dan laporan.

3. **Ketua RT**
   - Mengelola data warga dan KK di wilayah RT sendiri.
   - Memproses pengajuan surat dan pengaduan.
   - Memantau iuran, keuangan, inventaris, serta laporan RT.

4. **Sekretaris**
   - Membantu pengelolaan administrasi, surat, data, dan arsip.

5. **Bendahara**
   - Mengelola iuran, pemasukan, pengeluaran, dan laporan keuangan.

6. **Warga**
   - Melihat dan mengelola informasi pribadi.
   - Mengajukan surat, melihat tagihan iuran, mengirim pengaduan, dan membaca pengumuman.

Hak akses setiap peran harus dibatasi berdasarkan jabatan dan wilayah tugasnya.

## 5. Fitur

### A. Dashboard
- Ringkasan jumlah penduduk dan KK.
- Statistik surat, iuran, dan keuangan.
- Informasi pengumuman terbaru.
- Ringkasan aktivitas administrasi.

### B. Penduduk
- Tambah, lihat, ubah, dan arsipkan data penduduk.
- Data NIK, nama, tempat/tanggal lahir, jenis kelamin, alamat, agama, pekerjaan, dan status penduduk.
- Pencarian dan filter data.
- Pembatasan data berdasarkan wilayah RT.

### C. Kartu Keluarga
- Pengelolaan nomor KK.
- Data kepala keluarga.
- Daftar anggota keluarga.
- Hubungan anggota keluarga.
- Riwayat perubahan data keluarga.

### D. Surat
Mendukung 11 jenis surat:

1. Surat Pengantar Umum.
2. Surat Keterangan Domisili / Domisili Sementara.
3. Surat Pengantar Pencatatan Biodata / NIK Pertama Kali.
4. Surat Pengantar SKTM.
5. Surat Pengantar SKCK.
6. Surat Pengantar Usaha.
7. Surat Pengantar Kematian.
8. Surat Pengantar Kelahiran.
9. Surat Pengantar Izin Keramaian / Persetujuan Lingkungan.
10. Rekap Data Warga.
11. Rekap Data Keluarga.

Ketentuan fitur:
- Formulir pengajuan sesuai jenis surat.
- Data warga dan keluarga terisi otomatis jika tersedia.
- Nomor surat otomatis.
- Alur persetujuan RT/RW sesuai kewenangan.
- Status: Draft, Diajukan, Diproses, Disetujui, Ditolak, dan Selesai.
- Cetak dan unduh surat dalam PDF.
- Arsip dan riwayat surat.
- Pencarian berdasarkan nomor, tanggal, dan jenis surat.

Surat pengantar RT/RW harus dibedakan dari dokumen resmi yang diterbitkan oleh desa/kelurahan atau instansi terkait.

### E. Iuran
- Pengaturan jenis dan nominal iuran.
- Pencatatan tagihan per warga atau KK.
- Periode iuran.
- Status pembayaran.
- Riwayat pembayaran.
- Pencatatan pembayaran tunai.

### F. Keuangan
- Pencatatan pemasukan dan pengeluaran.
- Kategori transaksi.
- Nominal dan keterangan transaksi.
- Saldo kas.
- Riwayat transaksi.
- Laporan keuangan RT/RW.

### G. Inventaris
- Data barang inventaris.
- Jumlah barang.
- Kondisi barang.
- Lokasi penyimpanan.
- Riwayat pencatatan dan perubahan.

### H. Pengumuman
- Membuat dan mengelola pengumuman.
- Menampilkan pengumuman kepada warga.
- Menyimpan tanggal dan pembuat pengumuman.

### I. Pengaduan Warga
- Warga dapat mengirim pengaduan.
- Kategori dan deskripsi pengaduan.
- Upload foto pendukung.
- Status pengaduan.
- Tanggapan pengurus.
- Riwayat penanganan pengaduan.

### J. Laporan
- Rekap data penduduk dan KK.
- Rekap surat.
- Rekap iuran.
- Laporan pemasukan dan pengeluaran.
- Laporan inventaris.
- Rekap pengaduan.

### K. Pengguna dan Hak Akses
- Pengelolaan akun pengguna.
- Pengaturan peran dan jabatan.
- Pengaturan wilayah RT/RW.
- Aktivasi dan penonaktifan akun.
- Pembatasan akses berdasarkan peran.

### Alur utama sistem

1. Administrator membuat akun pengurus RW dan RT.
2. Pengurus RT memasukkan data penduduk dan KK.
3. Warga mendapatkan akun untuk mengakses layanan.
4. Warga mengajukan surat atau mengirim pengaduan.
5. Pengurus RT memproses permohonan.
6. Bendahara mengelola iuran dan keuangan.
7. Pengurus RW memantau laporan seluruh RT.

## 6. Struktur Data

Database menggunakan SQLite dengan tabel utama berikut:

| Tabel | Data yang disimpan |
|---|---|
| `wilayah` | Identitas RW, RT, dan alamat wilayah |
| `penduduk` | NIK, nama, tempat/tanggal lahir, jenis kelamin, alamat, agama, pekerjaan, status |
| `kartu_keluarga` | Nomor KK dan kepala keluarga |
| `anggota_keluarga` | Relasi penduduk dengan KK dan hubungan keluarga |
| `pengguna` | Nama akun, email, password hash, jabatan, peran, wilayah |
| `sesi` | Token sesi, pengguna, waktu dibuat, dan kedaluwarsa |
| `surat` | Jenis, nomor, pemohon, tanggal, status, dan dokumen |
| `riwayat_surat` | Riwayat proses dan persetujuan surat |
| `iuran` | Jenis iuran, periode, nominal, dan status |
| `pembayaran_iuran` | Pembayaran, tanggal, nominal, dan pencatat |
| `transaksi_keuangan` | Pemasukan, pengeluaran, kategori, nominal, dan keterangan |
| `inventaris` | Barang, jumlah, kondisi, lokasi, dan tanggal pencatatan |
| `pengumuman` | Judul, isi, tanggal, dan pembuat |
| `pengaduan` | Pelapor, kategori, deskripsi, foto, status, dan tanggapan |
| `aktivitas` | Catatan aktivitas pengguna dan perubahan data |

Relasi data harus dirancang agar informasi penduduk, keluarga, wilayah, surat, dan transaksi tetap konsisten.

## 7. API

API menggunakan endpoint Next.js Route Handlers dan format JSON.

Kelompok API utama:

- `/api/auth` — login, logout, dan sesi.
- `/api/pengguna` — pengguna dan hak akses.
- `/api/wilayah` — pengelolaan RT/RW.
- `/api/penduduk` — data penduduk.
- `/api/kartu-keluarga` — data KK dan anggota keluarga.
- `/api/surat` — pengajuan dan pengelolaan surat.
- `/api/iuran` — tagihan dan pembayaran.
- `/api/keuangan` — transaksi keuangan.
- `/api/inventaris` — inventaris.
- `/api/pengumuman` — pengumuman.
- `/api/pengaduan` — pengaduan warga.
- `/api/laporan` — laporan dan rekap data.

Ketentuan API:
- Menggunakan format JSON.
- Endpoint privat wajib memeriksa autentikasi dan hak akses.
- Validasi input dilakukan di sisi server.
- Gunakan HTTP status yang sesuai.
- Format pesan kesalahan konsisten, misalnya `{ "pesan": "Data tidak ditemukan" }`.
- Data pribadi tidak boleh dikirim kepada pengguna yang tidak memiliki izin.

## 8. Data Contoh

Saat database pertama kali dibuat, sistem otomatis menyediakan data contoh untuk pengujian:

- Satu akun Administrator.
- Contoh wilayah RW dan beberapa RT.
- Contoh akun Ketua RW, Ketua RT, Sekretaris, dan Bendahara.
- Contoh akun warga.
- Data penduduk dan KK.
- Contoh pengajuan dan arsip surat.
- Contoh tagihan dan pembayaran iuran.
- Contoh pemasukan dan pengeluaran.
- Contoh inventaris.
- Contoh pengumuman.
- Contoh pengaduan.

Data contoh harus dapat dibedakan dari data asli dan dapat dihapus melalui mekanisme yang aman setelah pengujian selesai.

## 9. Di Luar Versi Ini

Fitur berikut belum termasuk versi awal:

- Pencatatan keamanan dan tamu.
- Peta digital wilayah.
- Kegiatan dan absensi warga.
- Notifikasi otomatis melalui WhatsApp.
- Integrasi payment gateway.
- Integrasi layanan eksternal yang membutuhkan biaya tambahan.
- Otomatisasi lanjutan di luar proses administrasi utama.

Fitur tersebut dapat dipertimbangkan pada pengembangan berikutnya tanpa mengganggu struktur sistem utama.

## 10. Kriteria Selesai

Aplikasi dinyatakan selesai apabila:

- Aplikasi dapat dijalankan menggunakan Node.js 24.
- Database SQLite dibuat otomatis.
- Login dan logout berjalan dengan aman.
- Enam peran pengguna memiliki hak akses yang sesuai.
- Pembatasan wilayah RT/RW berjalan dengan benar.
- Pengelolaan penduduk dan KK berfungsi.
- Sebelas jenis surat dapat dikelola sesuai alur persetujuan.
- Surat dapat dicetak dan diunduh dalam PDF.
- Pengelolaan iuran dan pembayaran berjalan.
- Pengelolaan keuangan dan inventaris berjalan.
- Pengumuman dapat ditampilkan kepada warga.
- Warga dapat mengirim dan memantau pengaduan.
- Laporan dapat menampilkan data yang benar.
- Aktivitas penting pengguna tercatat.
- Data pribadi dan dokumen terlindungi dari akses tanpa izin.
- Backup dan pemulihan database dapat dilakukan.
- Tampilan responsif pada HP dan laptop.
- Tidak ada kesalahan utama pada alur penggunaan aplikasi.

