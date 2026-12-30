// Daftar izin (hak akses) aplikasi. Tanpa impor, supaya aman dipakai di banyak tempat.
// Admin (ketua RW) selalu memegang semua izin. Peran lain bisa diatur di Pengaturan > Hak Akses.

export const PERAN_NON_ADMIN = ["ketua_rt", "sekretaris", "bendahara"] as const;
export type PeranNonAdmin = (typeof PERAN_NON_ADMIN)[number];

export type Izin = {
  kunci: string;
  grup: string;
  nama: string;
  default: PeranNonAdmin[];
  bisaDiatur: boolean; // false = hanya admin, tidak bisa diberikan ke peran lain
};

export const DAFTAR_IZIN: Izin[] = [
  { kunci: "warga.lihat", grup: "Data Warga", nama: "Lihat data warga", default: ["ketua_rt", "sekretaris", "bendahara"], bisaDiatur: true },
  { kunci: "warga.ubah", grup: "Data Warga", nama: "Tambah dan ubah data warga", default: ["ketua_rt", "sekretaris"], bisaDiatur: true },
  { kunci: "iuran.lihat", grup: "Iuran", nama: "Lihat tagihan iuran", default: ["ketua_rt", "sekretaris", "bendahara"], bisaDiatur: true },
  { kunci: "iuran.bayar", grup: "Iuran", nama: "Catat pembayaran", default: ["ketua_rt", "sekretaris", "bendahara"], bisaDiatur: true },
  { kunci: "iuran.nominal", grup: "Iuran", nama: "Ubah nominal khusus warga", default: ["ketua_rt"], bisaDiatur: true },
  { kunci: "surat.lihat", grup: "Surat", nama: "Lihat daftar surat dan cetak", default: ["ketua_rt", "sekretaris", "bendahara"], bisaDiatur: true },
  { kunci: "surat.buat", grup: "Surat", nama: "Buat surat", default: ["ketua_rt", "sekretaris"], bisaDiatur: true },
  { kunci: "surat.atas_nama", grup: "Surat", nama: "Buat surat a.n. ketua", default: ["sekretaris"], bisaDiatur: true },
  { kunci: "surat.hapus", grup: "Surat", nama: "Hapus surat", default: ["ketua_rt"], bisaDiatur: true },
  { kunci: "riwayat.lihat", grup: "Riwayat", nama: "Lihat riwayat perubahan", default: ["ketua_rt"], bisaDiatur: true },
  { kunci: "pengaturan.lihat", grup: "Pengaturan", nama: "Lihat pengaturan kop dan surat", default: ["ketua_rt"], bisaDiatur: true },
  { kunci: "pengaturan.ubah", grup: "Pengaturan", nama: "Ubah pengaturan kop dan surat", default: ["ketua_rt"], bisaDiatur: true },
  { kunci: "backup.unduh", grup: "Backup", nama: "Unduh backup dan lihat status backup", default: ["ketua_rt"], bisaDiatur: true },
  { kunci: "pengguna.kelola", grup: "Pengguna dan hak akses", nama: "Kelola akun pengguna", default: [], bisaDiatur: false },
  { kunci: "hak_akses.kelola", grup: "Pengguna dan hak akses", nama: "Atur hak akses peran", default: [], bisaDiatur: false },
];

// Izin yang sudah ada sejak versi awal. Izin yang ditambahkan kemudian tidak masuk daftar ini,
// sehingga pada database lama hanya izin baru yang diisi nilai awalnya.
export const KUNCI_IZIN_LAMA = [
  "warga.lihat", "warga.ubah", "iuran.lihat", "iuran.bayar", "iuran.nominal",
  "surat.lihat", "surat.buat", "surat.atas_nama", "surat.hapus", "riwayat.lihat",
  "pengaturan.lihat", "pengaturan.ubah", "pengguna.kelola", "hak_akses.kelola",
];
