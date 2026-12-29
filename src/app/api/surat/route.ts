import { izinUntukPeran } from "@/lib/izin";
import { wajibIzin } from "@/lib/izin";
// GET /api/surat: daftar surat yang sudah dibuat
// POST /api/surat: buat surat baru dengan nomor otomatis (admin, ketua RT, sekretaris).
//   Nomor dibuat dalam transaksi yang dikunci, jadi dua pembuatan bersamaan tidak akan kembar.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { catatRiwayat } from "@/lib/riwayat";
import { tanggalHariIni } from "@/lib/validasi-iuran";
import { isiFormatNomor, KETERANGAN_JENIS } from "@/lib/surat";
import { NAMA_JENIS_SURAT } from "@/lib/validasi-pengaturan";

export async function GET() {
  const hasil = await wajibIzin("surat.lihat");
  if ("respons" in hasil) return hasil.respons;

  const daftar = getDb()
    .prepare(
      `SELECT s.id, s.nomor_surat, s.jenis_surat, s.tanggal_dibuat, s.penanda_tangan, w.nama, w.blok_rumah
       FROM surat s JOIN warga w ON w.id = s.warga_id
       ORDER BY s.id DESC LIMIT 200`
    )
    .all() as { id: number; nomor_surat: string; jenis_surat: string; tanggal_dibuat: string; penanda_tangan: string; nama: string; blok_rumah: string }[];

  return Response.json({
    surat: daftar.map((s) => ({ ...s, nama_jenis: NAMA_JENIS_SURAT[s.jenis_surat] ?? s.jenis_surat })),
  });
}

export async function POST(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("surat.buat");
  if ("respons" in hasil) return hasil.respons;

  let data: { jenis_surat?: unknown; warga_id?: unknown; atas_nama_ketua?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const jenis = String(data.jenis_surat ?? "");
  const wargaId = Number(data.warga_id);
  const db = getDb();

  const pengaturan = db
    .prepare("SELECT penanda_tangan, format_nomor FROM pengaturan_surat WHERE jenis_surat = ?")
    .get(jenis) as { penanda_tangan: string; format_nomor: string } | undefined;
  if (!pengaturan) return jawabanError(404, "Jenis surat tidak ditemukan.");

  const warga = db.prepare("SELECT nama FROM warga WHERE id = ?").get(wargaId) as { nama: string } | undefined;
  if (!warga) return jawabanError(404, "Data warga tidak ditemukan. Catat warga di Data Warga terlebih dahulu.");

  // Hanya sekretaris yang boleh menandatangani atas nama ketua
  const aN = data.atas_nama_ketua === true && izinUntukPeran(hasil.pengguna.peran).includes("surat.atas_nama");
  const penanda = aN ? `a.n. ${pengaturan.penanda_tangan}` : pengaturan.penanda_tangan;

  const tanggal = tanggalHariIni();
  const [tahun, bulan] = tanggal.split("-").map(Number);

  // BEGIN IMMEDIATE mengunci database sampai selesai, jadi tidak ada dua pembuatan yang berjalan bersamaan
  db.exec("BEGIN IMMEDIATE");
  try {
    const sudahAda = (db
      .prepare("SELECT COUNT(*) AS n FROM surat WHERE jenis_surat = ? AND substr(tanggal_dibuat, 1, 4) = ?")
      .get(jenis, String(tahun)) as { n: number }).n;

    let urut = sudahAda + 1;
    let nomor = isiFormatNomor(pengaturan.format_nomor, urut, bulan, tahun);
    // Kalau nomor sudah dipakai (misalnya karena format yang berbeda), cari nomor berikutnya yang kosong
    while (db.prepare("SELECT 1 FROM surat WHERE nomor_surat = ?").get(nomor)) {
      urut++;
      nomor = isiFormatNomor(pengaturan.format_nomor, urut, bulan, tahun);
    }

    const simpan = db
      .prepare(
        "INSERT INTO surat (jenis_surat, warga_id, nomor_surat, tanggal_dibuat, penanda_tangan, dibuat_oleh) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(jenis, wargaId, nomor, tanggal, penanda, hasil.pengguna.id);

    catatRiwayat(hasil.pengguna.id, `Membuat ${NAMA_JENIS_SURAT[jenis] ?? jenis} ${nomor} untuk ${warga.nama}`, "surat");
    db.exec("COMMIT");
    return Response.json({ pesan: "Surat berhasil dibuat.", id: Number(simpan.lastInsertRowid), nomor_surat: nomor }, { status: 201 });
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
