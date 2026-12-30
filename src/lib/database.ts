// Koneksi database SQLite untuk Data RT/RW.
// Database dibuat otomatis di data/data-rtrw.db saat pertama kali dipakai.
// Tabel dan data contoh hanya dibuat kalau belum ada (aman dijalankan berulang).

import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { DAFTAR_IZIN, KUNCI_IZIN_LAMA } from "@/lib/izin-daftar";

// Lokasi file database (relatif terhadap folder project)
const LOKASI_DB = path.join(process.cwd(), "data", "data-rtrw.db");

// Skema semua tabel sesuai PRD bagian 6
const SKEMA = `
CREATE TABLE IF NOT EXISTS pengguna (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  peran TEXT NOT NULL CHECK (peran IN ('admin', 'ketua_rt', 'sekretaris', 'bendahara')),
  nama TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS warga (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  blok_rumah TEXT NOT NULL,
  nomor_kk TEXT NOT NULL,
  nik TEXT,
  nomor_hp TEXT,
  status_tinggal TEXT NOT NULL DEFAULT 'tetap' CHECK (status_tinggal IN ('tetap', 'kontrak', 'pindah')),
  tanggal_lahir TEXT,
  jenis_kelamin TEXT CHECK (jenis_kelamin IN ('L', 'P') OR jenis_kelamin IS NULL)
);

CREATE TABLE IF NOT EXISTS iuran (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  nominal_standar INTEGER NOT NULL CHECK (nominal_standar >= 0)
);

-- Nominal khusus untuk warga tertentu (kosong = pakai nominal standar)
CREATE TABLE IF NOT EXISTS tagihan_warga (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  warga_id INTEGER NOT NULL REFERENCES warga(id),
  nominal INTEGER CHECK (nominal IS NULL OR nominal >= 0),
  bulan INTEGER NOT NULL CHECK (bulan BETWEEN 1 AND 12),
  tahun INTEGER NOT NULL,
  UNIQUE (warga_id, bulan, tahun)
);

-- Satu baris per bulan, walaupun dibayar sekaligus untuk beberapa bulan
CREATE TABLE IF NOT EXISTS pembayaran (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  warga_id INTEGER NOT NULL REFERENCES warga(id),
  bulan INTEGER NOT NULL CHECK (bulan BETWEEN 1 AND 12),
  tahun INTEGER NOT NULL,
  jumlah INTEGER NOT NULL CHECK (jumlah >= 0),
  tanggal_bayar TEXT NOT NULL,
  dicatat_oleh INTEGER NOT NULL REFERENCES pengguna(id),
  UNIQUE (warga_id, bulan, tahun)
);

CREATE TABLE IF NOT EXISTS surat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  jenis_surat TEXT NOT NULL,
  warga_id INTEGER NOT NULL REFERENCES warga(id),
  nomor_surat TEXT NOT NULL UNIQUE,
  tanggal_dibuat TEXT NOT NULL,
  penanda_tangan TEXT NOT NULL,
  dibuat_oleh INTEGER NOT NULL REFERENCES pengguna(id)
);

CREATE TABLE IF NOT EXISTS pengaturan_surat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  jenis_surat TEXT NOT NULL UNIQUE,
  penanda_tangan TEXT NOT NULL,
  format_nomor TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sesi (
  id TEXT PRIMARY KEY,
  pengguna_id INTEGER NOT NULL REFERENCES pengguna(id),
  kedaluwarsa TEXT NOT NULL
);

-- Pengaturan umum tambahan: kop surat dan logo (key-value)
CREATE TABLE IF NOT EXISTS pengaturan_umum (
  kunci TEXT PRIMARY KEY,
  nilai TEXT NOT NULL
);

-- Hak akses per peran (admin selalu punya semua izin, tidak disimpan di sini)
CREATE TABLE IF NOT EXISTS hak_akses (
  peran TEXT NOT NULL,
  izin TEXT NOT NULL,
  PRIMARY KEY (peran, izin)
);

CREATE TABLE IF NOT EXISTS riwayat_perubahan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pengguna_id INTEGER NOT NULL REFERENCES pengguna(id),
  aksi TEXT NOT NULL,
  tabel TEXT NOT NULL,
  waktu TEXT NOT NULL
);
`;

// Akun contoh (PRD bagian 8).
// Password ini hanya untuk tahap pengecekan dan wajib diganti.
const AKUN_CONTOH = [
  { username: "admin", password: "1234", peran: "admin", nama: "Developer" },
  { username: "ketua_rt", password: "ketuart2026", peran: "ketua_rt", nama: "Ketua RT 03" },
  { username: "sekretaris", password: "sekretaris2026", peran: "sekretaris", nama: "Sekretaris RT" },
  { username: "bendahara", password: "bendahara2026", peran: "bendahara", nama: "Bendahara RT" },
];

// Lima warga contoh dengan blok dan nomor rumah berbeda
const WARGA_CONTOH = [
  ["Budi Santoso", "A-01", "3275010101010001", "081234560001", "3275010101800001", "tetap", "1980-01-15", "L"],
  ["Siti Aminah", "A-02", "3275010101010002", "081234560002", "3275010101800002", "tetap", "1985-03-20", "P"],
  ["Rudi Hartono", "B-07", "3275010101010003", "081234560003", "3275010101800003", "kontrak", "1990-07-02", "L"],
  ["Dewi Lestari", "B-08", "3275010101010004", "081234560004", "3275010101800004", "tetap", "1992-11-11", "P"],
  ["Agus Priyono", "C-03", "3275010101010005", "081234560005", "3275010101800005", "pindah", "1978-05-05", "L"],
];

// Pengaturan default untuk enam jenis surat (PRD bagian 5 dan 8)
const PENGATURAN_SURAT_CONTOH = [
  ["ktp_kk", "Ketua RT", "{urut}/RT03/{bulan_romawi}/{tahun}"],
  ["domisili", "Ketua RT", "{urut}/RT03/{bulan_romawi}/{tahun}"],
  ["pindah_datang_keluar", "Ketua RT", "{urut}/RT03/{bulan_romawi}/{tahun}"],
  ["pengantar_nikah", "Ketua RW", "{urut}/RW05/{bulan_romawi}/{tahun}"],
  ["pengantar_akta", "Ketua RW", "{urut}/RW05/{bulan_romawi}/{tahun}"],
  ["keterangan_lahir_mati", "Ketua RT", "{urut}/RT03/{bulan_romawi}/{tahun}"],
];

// Simpan satu koneksi saja selama aplikasi berjalan (penting saat mode dev,
// supaya file database tidak dibuka berkali-kali).
const globalUntukDb = globalThis as unknown as { __db?: DatabaseSync };

// Membuat tabel dan data contoh jika database masih kosong
function siapkanDatabase(db: DatabaseSync) {
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SKEMA);

  // Migrasi: kolom wajib ganti password (untuk database yang sudah ada)
  const kolomPengguna = db.prepare("PRAGMA table_info(pengguna)").all() as { name: string }[];
  if (!kolomPengguna.some((k) => k.name === "perlu_ganti_password")) {
    db.exec("ALTER TABLE pengguna ADD COLUMN perlu_ganti_password INTEGER NOT NULL DEFAULT 0");
  }

  // Isi hak akses awal sekali saja. Pada database lama, izin lama tidak ditimpa, hanya izin baru yang diisi.
  const versiHak = db.prepare("SELECT nilai FROM pengaturan_umum WHERE kunci = 'versi_hak_akses'").get();
  if (!versiHak) {
    const adaHak = (db.prepare("SELECT COUNT(*) AS n FROM hak_akses").get() as { n: number }).n > 0;
    const tambahHak = db.prepare("INSERT OR IGNORE INTO hak_akses (peran, izin) VALUES (?, ?)");
    for (const izin of DAFTAR_IZIN) {
      if (adaHak && KUNCI_IZIN_LAMA.includes(izin.kunci)) continue;
      for (const peran of izin.default) tambahHak.run(peran, izin.kunci);
    }
    db.prepare("INSERT INTO pengaturan_umum (kunci, nilai) VALUES ('versi_hak_akses', '2')").run();
  }

  // Data contoh hanya dibuat kalau belum ada pengguna sama sekali
  const jumlahPengguna = db.prepare("SELECT COUNT(*) AS jumlah FROM pengguna").get() as { jumlah: number };
  if (jumlahPengguna.jumlah > 0) return;

  db.exec("BEGIN");
  try {
    const tambahPengguna = db.prepare(
      "INSERT INTO pengguna (username, password_hash, peran, nama) VALUES (?, ?, ?, ?)"
    );
    for (const akun of AKUN_CONTOH) {
      // Password disimpan dalam bentuk hash, tidak pernah teks biasa
      const hash = bcrypt.hashSync(akun.password, 10);
      tambahPengguna.run(akun.username, hash, akun.peran, akun.nama);
    }

    const tambahWarga = db.prepare(
      `INSERT INTO warga (nama, blok_rumah, nomor_kk, nik, nomor_hp, status_tinggal, tanggal_lahir, jenis_kelamin)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const w of WARGA_CONTOH) {
      tambahWarga.run(w[0], w[1], w[2], w[4], w[3], w[5], w[6], w[7]);
    }

    // Iuran kebersihan, Rp20.000 per bulan
    db.prepare("INSERT INTO iuran (nama, nominal_standar) VALUES (?, ?)").run("Iuran kebersihan", 20000);

    const tambahPengaturan = db.prepare(
      "INSERT INTO pengaturan_surat (jenis_surat, penanda_tangan, format_nomor) VALUES (?, ?, ?)"
    );
    for (const p of PENGATURAN_SURAT_CONTOH) {
      tambahPengaturan.run(p[0], p[1], p[2]);
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

// Mengembalikan koneksi database yang sudah siap pakai
export function getDb(): DatabaseSync {
  if (!globalUntukDb.__db) {
    fs.mkdirSync(path.dirname(LOKASI_DB), { recursive: true });
    const db = new DatabaseSync(LOKASI_DB);
    siapkanDatabase(db);
    globalUntukDb.__db = db;
  }
  return globalUntukDb.__db;
}
