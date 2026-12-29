# 

# PRD · Data RT/RW

Dokumen ini menjelaskan aplikasi yang akan dibuat. Simpan di folder utama project sebagai `PRD.md`. Setiap prompt untuk alat AI harus meminta alat tersebut membaca file ini lebih dulu.

## 1. Ringkasan

Data RT/RW adalah aplikasi pencatatan untuk pengurus RT/RW. Fungsi utamanya: mengganti buku tulis yang berantakan dengan data warga, pencatatan iuran bulanan, dan pembuatan surat pengantar yang tersimpan rapi.

## 2. Prinsip

- Satu aplikasi, satu database: file SQLite `data/data-rtrw.db`.
- Setup sederhana: cukup Node.js versi terbaru, lalu `npm install` dan `npm run dev`.
- Database dan data contoh dibuat otomatis saat aplikasi pertama kali dijalankan.
- Tampilan dirancang responsif, nyaman dibuka di HP maupun laptop.
- Kode mudah dibaca pemula: nama fungsi dan variabel boleh memakai bahasa Indonesia, setiap bagian penting diberi komentar singkat.
- Setiap tahap harus punya cara uji yang jelas (lihat `TAHAP.md`).

## 3. Stack

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js (App Router) + React + TypeScript |
| Tampilan | Tailwind CSS v4, ikon lucide-react, font Plus Jakarta Sans. Layout berbasis sidebar kiri dengan kartu-kartu ringkasan |
| Komponen | shadcn/ui, sonner untuk notifikasi, Recharts untuk grafik |
| Database | SQLite bawaan Node.js (`node:sqlite`), file `data/data-rtrw.db` |
| Login | Username + password, bcryptjs, sesi di tabel `sesi`, cookie httpOnly |
| Warna utama | Latar putih abu-abu sangat muda (#F8FAF9), sidebar dan kartu putih (#FFFFFF), aksen hijau (#3FA573) untuk menu aktif, tombol, dan grafik, teks gelap abu-abu tua (#1F2A24). Warna disimpan sebagai variabel di `globals.css` |

Catatan versi: Node.js versi terbaru yang mendukung `node:sqlite`.

## 4. Peran

| Peran | Yang bisa dilakukan | Yang tidak bisa dilakukan |
| --- | --- | --- |
| Admin (ketua RW) | Semua fitur, termasuk pengaturan penanda tangan, format nomor surat, dan membuat ulang password pengurus | - |
| Ketua RT | Melihat dan mengubah semua data, mengatur penanda tangan dan format nomor surat | Membuat akun baru |
| Sekretaris | Menambah dan mengubah data warga, membuat surat (boleh a.n. ketua) | Mengubah pengaturan |
| Bendahara | Mencatat pembayaran iuran, melihat data warga | Mengubah data warga |
| Warga | Melihat data dirinya sendiri | Mengubah data apa pun |

## 5. Fitur

1. **Data warga**: daftar warga dengan pencarian, tambah dan ubah data. Kolom: nama, blok dan nomor rumah, nomor KK, NIK (opsional), nomor HP, status tinggal, tanggal lahir, jenis kelamin.
2. **Iuran bulanan**: satu jenis iuran rutin dengan nominal standar yang bisa diubah per warga. Setiap pembayaran dicatat per bulan, walaupun dibayar sekaligus untuk beberapa bulan. Tampil daftar tunggakan.
3. **Surat**: enam jenis surat (pengantar KTP/KK, keterangan domisili, pengantar pindah datang/keluar, pengantar nikah, pengantar akta kelahiran dan kematian, keterangan kelahiran/kematian lingkungan). Warga yang belum ada datanya dicatat dulu, lalu dibuatkan surat. Nomor surat dibuat otomatis.
4. **Penanda tangan dan nomor surat**: penanda tangan diatur per jenis surat. Format nomor surat bisa disesuaikan, misalnya `001/RT03/XII/2026`.
5. **Beranda**: kartu ringkasan (jumlah warga aktif, tagihan bulan ini, sudah dibayar, belum dibayar) dan grafik pembayaran per bulan.
6. **Riwayat perubahan**: setiap perubahan data dicatat (siapa, apa, kapan).
7. **Backup**: salinan database otomatis tiap minggu, beberapa salinan terakhir disimpan, dan pengurus bisa mengunduh backup manual.

## 6. Struktur data

Tabel:

- `pengguna`: `id`, `username` (unik), `password_hash`, `peran`, `nama`
- `warga`: `id`, `nama`, `blok_rumah`, `nomor_kk`, `nik` (opsional), `nomor_hp`, `status_tinggal`, `tanggal_lahir`, `jenis_kelamin`
- `iuran`: `id`, `nama`, `nominal_standar`
- `tagihan_warga`: `id`, `warga_id` (relasi ke `warga`), `nominal` (jika berbeda dari standar), `bulan`, `tahun`
- `pembayaran`: `id`, `warga_id` (relasi ke `warga`), `bulan`, `tahun`, `jumlah`, `tanggal_bayar`, `dicatat_oleh` (relasi ke `pengguna`)
- `surat`: `id`, `jenis_surat`, `warga_id` (relasi ke `warga`), `nomor_surat` (unik), `tanggal_dibuat`, `penanda_tangan`, `dibuat_oleh` (relasi ke `pengguna`)
- `pengaturan_surat`: `id`, `jenis_surat` (unik), `penanda_tangan`, `format_nomor`
- `sesi`: `id`, `pengguna_id` (relasi ke `pengguna`), `kedaluwarsa`
- `riwayat_perubahan`: `id`, `pengguna_id`, `aksi`, `tabel`, `waktu`

Aturan data:

- Nominal iuran tidak boleh negatif.
- Pembayaran sekaligus beberapa bulan disimpan sebagai beberapa baris per bulan, dalam satu transaksi.
- Warga yang masih punya iuran atau surat tidak bisa dihapus; cukup diubah statusnya menjadi pindah.
- Nomor surat tidak boleh kembar.

## 7. API

Semua API mengembalikan JSON. Error dikembalikan sebagai `{ "pesan": "..." }` dengan status HTTP yang sesuai.

Publik

- `POST /api/masuk`: login dengan username dan password
- `POST /api/keluar`: logout

Admin / peran terlindungi (wajib login; permintaan yang mengubah data wajib `Content-Type: application/json`)

- `GET /api/warga`: daftar warga dengan pencarian
- `POST /api/warga`: tambah warga
- `PUT /api/warga/[id]`: ubah data warga
- `GET /api/iuran/tagihan?bulan=&tahun=`: daftar tagihan dan status bayar
- `POST /api/iuran/pembayaran`: catat pembayaran (bisa beberapa bulan)
- `GET /api/beranda`: ringkasan kartu dan data grafik pembayaran per bulan
- `GET /api/surat`: daftar surat yang sudah dibuat
- `POST /api/surat`: buat surat baru beserta nomor otomatis
- `GET /api/pengaturan`: lihat pengaturan (admin dan ketua)
- `PUT /api/pengaturan`: ubah penanda tangan dan format nomor surat (admin dan ketua)
- `POST /api/pengguna/[id]/reset-password`: buat ulang password sementara (admin)
- `GET /api/backup`: unduh backup manual (admin dan ketua)

## 8. Data contoh

Dibuat otomatis saat database baru:

- Akun admin: username `admin`, password awal 4 karakter. Wajib diganti setelah aplikasi selesai dicek; aplikasi menampilkan peringatan selama password ini masih dipakai.
- Satu akun contoh untuk tiap peran (ketua RT, ketua RW, sekretaris, bendahara), password minimal 8 karakter.
- Lima data warga contoh dengan blok dan nomor rumah berbeda.
- Satu jenis iuran kebersihan dengan nominal contoh Rp20.000 per bulan.
- Pengaturan surat default untuk enam jenis surat.

## 9. Di luar versi ini

- Iuran insidental (dana sosial, kegiatan 17 Agustus)
- Akun warga untuk melihat data sendiri (rencana: username nomor KK)
- Laporan dan grafik lanjutan
- Impor data dari buku tulis atau Excel
- Pengiriman surat lewat WhatsApp atau email
- Surat SKTM, SKU, Belum Menikah/Janda/Duda, dan SKCK

## 10. Keamanan

- Password disimpan dalam bentuk hash, tidak pernah dalam teks biasa.
- Password pengurus dan warga minimal 8 karakter; akun admin boleh 4 karakter hanya untuk tahap pengecekan, dan aplikasi memberi peringatan selama masih memakai password awal.
- Setiap pengurus login dengan akun sendiri, bukan akun bersama.
- Pemulihan password dilakukan oleh admin (ketua RW), karena tidak ada email.
- Semua perubahan data dicatat di riwayat perubahan.
- Backup otomatis tiap minggu dan backup manual bisa diunduh.
- File database dan `node_modules/` tidak ikut diunggah ke GitHub (dicantumkan di `.gitignore`).

## 11. Kriteria selesai

- [ ] `npm install` lalu `npm run dev` langsung jalan di komputer baru tanpa langkah tambahan.
- [ ] `npm run build` berhasil tanpa error.
- [ ] Login dengan username dan password berfungsi untuk setiap peran.
- [ ] Data warga bisa dicari, ditambah, dan diubah.
- [ ] Pembayaran iuran bisa dicatat per bulan, termasuk untuk beberapa bulan sekaligus, dan tunggakan tampil dengan benar.
- [ ] Enam jenis surat bisa dibuat dengan nomor otomatis yang tidak kembar.
- [ ] Tampilan nyaman di HP dan laptop, dengan sidebar yang berubah menjadi menu di layar kecil.
- [ ] Beranda menampilkan kartu ringkasan dan grafik pembayaran, dengan kontras teks yang cukup dibaca.
- [ ] Data contoh muncul setelah database baru dibuat.
- [ ] `README.md` berisi langkah instalasi untuk pemula.
- [ ] Repo GitHub sudah berisi kode, dan file database serta `node_modules` tidak ikut terunggah.
