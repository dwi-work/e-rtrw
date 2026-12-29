# TAHAP · Data RT/RW

Dokumen ini memecah `PRD.md` menjadi tahap kecil. Kerjakan berurutan: tahap berikutnya hanya dimulai kalau tahap sebelumnya sudah lolos semua cek.

Aturan umum:

- Setiap tahap punya **Cek** (cara mencoba hasilnya) dan **Selesai jika** (daftar yang harus terpenuhi).
- Jangan centang sebelum cara cek benar-benar dijalankan.
- Setiap prompt ke alat AI harus meminta alat itu membaca `PRD.md` dan file ini lebih dulu.

---

## Tahap 0: Persiapan proyek

**Tujuan:** kerangka proyek kosong bisa dijalankan di komputer mana pun.

**Yang dikerjakan:**

- Buat proyek Next.js (App Router, TypeScript, Tailwind CSS v4).
- Pasang shadcn/ui, lucide-react, sonner, dan Recharts.
- Pasang font Plus Jakarta Sans.
- Buat `.gitignore` yang mencantumkan `data/` dan `node_modules/`.
- Buat `README.md` awal berisi cara instalasi.

**Cek:** `npm install`, lalu `npm run dev`. Buka `http://localhost:3000`.

**Selesai jika:**

- [ ] Halaman awal tampil tanpa error di terminal.
- [ ] `npm run build` berhasil.
- [ ] `.gitignore` sudah mencantumkan `data/` dan `node_modules/`.

---

## Tahap 1: Database dan data contoh

**Tujuan:** database SQLite terbentuk otomatis dengan semua tabel dan data contoh.

**Yang dikerjakan:**

- Buat koneksi ke `data/data-rtrw.db` memakai `node:sqlite`.
- Buat semua tabel sesuai bagian 6 PRD (`pengguna`, `warga`, `iuran`, `tagihan_warga`, `pembayaran`, `surat`, `pengaturan_surat`, `sesi`, `riwayat_perubahan`).
- Isi data contoh: akun admin (password 4 karakter), satu akun tiap peran, lima warga, satu iuran kebersihan Rp20.000, dan pengaturan enam surat.
- Data contoh hanya dibuat kalau database masih kosong.

**Cek:** hapus folder `data/`, jalankan `npm run dev`, lalu buka file database dengan alat SQLite. Hitung baris tiap tabel.

**Selesai jika:**

- [ ] Folder `data/` dan file database terbentuk otomatis.
- [ ] Semua tabel ada dan kolomnya sesuai PRD.
- [ ] Ada 4 akun (ketua RW sebagai admin, ketua RT, sekretaris, bendahara), 5 warga, 1 iuran, dan 6 pengaturan surat.
- [ ] Menjalankan ulang aplikasi tidak menggandakan data contoh.

---

## Tahap 2: Login, sesi, dan peran

**Tujuan:** hanya pengurus yang bisa masuk, dan setiap peran hanya bisa membuka halaman yang sesuai.

**Yang dikerjakan:**

- `POST /api/masuk` dan `POST /api/keluar`.
- Password dicek dengan bcryptjs. Sesi disimpan di tabel `sesi`, dipasang di cookie httpOnly.
- Halaman dan API yang dilindungi menolak permintaan tanpa login.
- Pembatasan peran sesuai tabel bagian 4 PRD.
- Peringatan di layar kalau admin masih memakai password awal.

**Cek:**

1. Login dengan setiap akun contoh: berhasil.
2. Login dengan password salah: ditolak dengan pesan `{ "pesan": "..." }`.
3. Buka API terlindungi tanpa login: ditolak.
4. Login sebagai bendahara, lalu coba akses pengaturan: ditolak.

**Selesai jika:**

- [ ] Keempat cek di atas lulus.
- [ ] Setelah logout, sesi lama tidak bisa dipakai lagi.
- [ ] Password tidak pernah tersimpan dalam teks biasa (cek di database).

---

## Tahap 3: Tata letak dan tema

**Tujuan:** kerangka halaman sudah sesuai gambar acuan dan nyaman dibuka di HP maupun laptop.

**Yang dikerjakan:**

- Sidebar kiri dengan menu: Beranda, Data Warga, Iuran, Surat, Pengaturan.
- Warna sesuai PRD bagian 3 disimpan sebagai variabel di `globals.css`.
- Di layar kecil, sidebar berubah menjadi menu.
- Menu yang tidak boleh dibuka peran tertentu disembunyikan.

**Cek:** buka aplikasi di laptop, lalu perkecil jendela browser ke lebar HP (sekitar 375 px) dan periksa tampilan.

**Selesai jika:**

- [ ] Warna latar, kartu, aksen, dan teks sesuai kode warna di PRD.
- [ ] Di layar HP, sidebar menjadi menu dan tidak menutupi isi halaman.
- [ ] Tidak ada tombol atau teks yang terpotong.

---

## Tahap 4: Daftar dan cari data warga

**Tujuan:** pengurus bisa melihat semua warga dan mencarinya dengan cepat.

**Yang dikerjakan:**

- `GET /api/warga` dengan pencarian nama, blok/nomor rumah, dan nomor KK.
- Halaman Data Warga menampilkan tabel atau daftar kartu, sesuai lebar layar.

**Cek:** cari "budi", lalu cari nomor KK salah satu warga contoh, lalu kosongkan pencarian.

**Selesai jika:**

- [ ] Pencarian nama, blok, dan nomor KK memberi hasil yang benar.
- [ ] Pencarian tanpa hasil menampilkan pesan yang jelas.
- [ ] Data contoh (5 warga) tampil semua.

---

## Tahap 5: Tambah dan ubah data warga

**Tujuan:** data warga bisa ditambah dan diperbaiki dengan aturan yang jelas.

**Yang dikerjakan:**

- `POST /api/warga` dan `PUT /api/warga/[id]` dengan form.
- Validasi: nama dan blok wajib diisi, nomor KK wajib 16 digit, NIK opsional tetapi kalau diisi harus 16 digit, dan nomor HP hanya angka.
- Hanya sekretaris, ketua RT, dan admin yang bisa menambah atau mengubah.

**Cek:**

1. Tambah warga baru dengan data lengkap: berhasil.
2. Tambah warga dengan nomor KK 15 digit: ditolak dengan pesan yang jelas.
3. Ubah status tinggal warga menjadi "pindah": berhasil.
4. Login sebagai bendahara, lalu coba ubah warga: ditolak.

**Selesai jika:**

- [ ] Keempat cek di atas lulus.
- [ ] Warga baru langsung muncul di daftar dan di pencarian.

---

## Tahap 6: Riwayat perubahan

**Tujuan:** setiap perubahan data bisa dilacak: siapa, apa, dan kapan.

**Yang dikerjakan:**

- Setiap tambah dan ubah (warga, pengaturan, pengguna) menulis satu baris ke `riwayat_perubahan`.
- Halaman riwayat sederhana: tabel dengan tanggal, pengguna, aksi, dan tabel yang diubah. Bisa dilihat admin dan ketua RT.

**Cek:** ubah satu data warga, lalu buka riwayat. Barisnya harus ada dengan nama pengguna yang benar.

**Selesai jika:**

- [ ] Setiap perubahan dari tahap 5 tercatat.
- [ ] Pencatatan dan perubahan data terjadi dalam satu transaksi (kalau salah satu gagal, keduanya dibatalkan).

---

## Tahap 7: Tagihan iuran dan daftar tunggakan

**Tujuan:** setiap warga punya tagihan iuran per bulan, dan pengurus bisa melihat siapa yang belum bayar.

**Yang dikerjakan:**

- Tampilan iuran: pilih bulan dan tahun, lalu tampil daftar warga dengan status "sudah bayar" atau "belum bayar".
- `GET /api/iuran/tagihan?bulan=&tahun=`.
- Nominal standar dipakai kecuali warga punya nominal sendiri di `tagihan_warga`.
- Tanda "belum bayar" memakai warna mustard atau aksen yang jelas.

**Cek:** pilih satu bulan, lalu cek daftar. Ubah nominal satu warga menjadi Rp15.000 dan pastikan tagihannya berubah.

**Selesai jika:**

- [ ] Daftar sesuai jumlah warga dan nominal yang benar.
- [ ] Nominal negatif ditolak.
- [ ] Status tampil benar untuk bulan yang berbeda.

---

## Tahap 8: Catat pembayaran

**Tujuan:** pembayaran tercatat per bulan, termasuk kalau dibayar sekaligus untuk beberapa bulan.

**Yang dikerjakan:**

- `POST /api/iuran/pembayaran` untuk satu atau beberapa bulan sekaligus.
- Setiap bulan menjadi satu baris di tabel `pembayaran`, dalam satu transaksi.
- Bendahara dan sekretaris bisa mencatat. Warga tidak bisa.

**Cek:**

1. Bayar satu warga untuk Januari sampai Maret sekaligus. Harus muncul tiga baris.
2. Cek daftar tunggakan bulan Februari: warga itu sudah tidak tampil sebagai belum bayar.
3. Bayar bulan yang sama dua kali: sistem harus menolak atau memberi peringatan.

**Selesai jika:**

- [ ] Ketiga cek lulus.
- [ ] Kalau satu bulan dalam pembayaran gagal, seluruh pembayaran dibatalkan.

---

## Tahap 9: Beranda

**Tujuan:** pengurus langsung melihat gambaran kondisi RT/RW saat membuka aplikasi.

**Yang dikerjakan:**

- `GET /api/beranda`.
- Empat kartu: jumlah warga aktif, tagihan bulan ini, sudah dibayar, belum dibayar.
- Grafik pembayaran per bulan memakai Recharts.

**Cek:** bandingkan angka di kartu dengan hitungan manual dari daftar tagihan bulan yang sama.

**Selesai jika:**

- [ ] Empat angka sama dengan hitungan manual.
- [ ] Grafik berubah setelah satu pembayaran baru dicatat.
- [ ] Grafik dan kartu terbaca di layar HP.

---

## Tahap 10: Pengaturan surat

**Tujuan:** penanda tangan dan format nomor surat bisa diatur per jenis surat.

**Yang dikerjakan:**

- `GET` dan `PUT /api/pengaturan`.
- Halaman pengaturan: pilih penanda tangan per jenis surat, atur format nomor (misalnya `001/RT03/XII/2026`).
- Hanya admin dan ketua RT yang bisa mengubah.

**Cek:** ubah format nomor surat, lalu login sebagai sekretaris dan coba ubah pengaturan (harus ditolak).

**Selesai jika:**

- [ ] Perubahan pengaturan tersimpan dan terbaca ulang setelah halaman dibuka lagi.
- [ ] Sekretaris dan bendahara tidak bisa mengubah pengaturan.

---

## Tahap 11: Surat dan nomor otomatis

**Tujuan:** enam jenis surat bisa dibuat untuk warga, dengan nomor yang selalu unik.

**Yang dikerjakan:**

- Halaman Surat: pilih jenis surat, pilih warga (kalau belum ada, catat dulu di tahap 5), lalu buat surat.
- `POST /api/surat` memberi nomor otomatis sesuai format di pengaturan.
- Sekretaris boleh membuat surat a.n. ketua. Kalimat "a.n. Ketua RT/RW" tercetak di surat.
- Tampilan surat siap cetak untuk keenam jenis.

**Cek:**

1. Buat satu surat dari setiap jenis (enam surat): semuanya berhasil.
2. Buat sepuluh surat sekaligus dengan cepat (misalnya dua orang membuat bersamaan): tidak ada nomor kembar.
3. Cetak satu surat, lalu periksa tampilannya di print preview.

**Selesai jika:**

- [ ] Enam jenis surat bisa dibuat dan dicetak.
- [ ] Tidak ada nomor surat yang kembar.
- [ ] Nama penanda tangan dan kalimat a.n. sesuai pengaturan.

---

## Tahap 12: Manajemen pengguna dan reset password

**Tujuan:** pengurus bisa dikelola dan password yang lupa bisa dipulihkan tanpa email.

**Yang dikerjakan:**

- `POST /api/pengguna/[id]/reset-password` membuat password sementara. Hanya admin yang bisa.
- Password sementara ditampilkan sekali di layar, lalu pengguna wajib menggantinya saat login berikutnya.
- Password baru minimal 8 karakter, kecuali akun admin untuk tahap pengecekan (4 karakter).

**Cek:** reset password sekretaris, login dengan password sementara, lalu pastikan diminta mengganti password.

**Selesai jika:**

- [ ] Reset hanya bisa dilakukan admin.
- [ ] Password lama tidak bisa dipakai lagi setelah reset.
- [ ] Peringatan password admin awal masih tampil sampai diganti.

---

## Tahap 13: Backup

**Tujuan:** data aman kalau file database rusak atau hilang.

**Yang dikerjakan:**

- Salinan database otomatis tiap minggu, disimpan di folder `data/backup/`, hanya beberapa salinan terakhir yang disimpan.
- `GET /api/backup` untuk unduh backup manual (admin dan ketua RT).

**Cek:** unduh backup manual, buka file hasilnya dengan alat SQLite, lalu hitung baris tabel `warga`. Jumlahnya harus sama dengan di aplikasi. Untuk backup otomatis, ubah jadwal ke beberapa menit untuk tes, lalu kembalikan.

**Selesai jika:**

- [ ] Backup manual bisa diunduh dan dibuka.
- [ ] Backup otomatis terbentuk sesuai jadwal.
- [ ] Salinan lama dihapus sesuai batas jumlah yang disimpan.

---

## Tahap 14: Penyelesaian dan serah terima

**Tujuan:** aplikasi siap dipakai dan bisa dipasang ulang oleh pemula.

**Yang dikerjakan:**

- Rapikan `README.md` dengan langkah instalasi untuk pemula.
- Pastikan `.gitignore` benar, lalu unggah ke GitHub.
- Jalankan ulang semua cek dari tahap 0 sampai 13.

**Cek:** clone repo ke folder baru di komputer lain (atau folder kosong), ikuti README dari awal.

**Selesai jika:**

- [ ] `npm install`, `npm run dev`, dan `npm run build` berjalan tanpa langkah tambahan.
- [ ] Semua kriteria di bagian 11 PRD terpenuhi.
- [ ] File database dan `node_modules/` tidak ada di GitHub.

---

## Di luar PRD saat ini

- Stok barang (rencana tahap pertama stok barang belum masuk PRD). Kalau mau dimasukkan, tambahkan sebagai tahap 15 dan 16 setelah PRD diperbarui.
- Iuran insidental, akun warga, laporan lanjutan, impor data, dan surat lain (SKTM, SKU, dan seterusnya) sesuai bagian 9 PRD.
