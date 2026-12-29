import { wajibIzin } from "@/lib/izin";
// POST /api/iuran/pembayaran
//   Mencatat pembayaran iuran untuk satu atau beberapa bulan sekaligus.
//   Isian: warga_id, bulan_mulai, tahun_mulai, jumlah_bulan (1-12).
//   Nominal dihitung di server (nominal khusus atau standar). Satu baris per bulan.
//   Kalau ada satu bulan yang sudah dibayar, seluruh pencatatan dibatalkan.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { catatRiwayat } from "@/lib/riwayat";
import { cekBulanTahun, daftarBulan, NAMA_BULAN, tanggalHariIni } from "@/lib/validasi-iuran";

export async function POST(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("iuran.bayar");
  if ("respons" in hasil) return hasil.respons;

  let data: { warga_id?: unknown; bulan_mulai?: unknown; tahun_mulai?: unknown; jumlah_bulan?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const mulai = cekBulanTahun(data.bulan_mulai, data.tahun_mulai);
  if (!mulai) return jawabanError(400, "Bulan dan tahun mulai wajib diisi dengan benar.");
  const jumlah = Number(data.jumlah_bulan);
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 12) {
    return jawabanError(400, "Jumlah bulan harus antara 1 sampai 12.");
  }

  const db = getDb();
  const wargaId = Number(data.warga_id);
  const warga = db.prepare("SELECT nama, status_tinggal FROM warga WHERE id = ?").get(wargaId) as
    | { nama: string; status_tinggal: string }
    | undefined;
  if (!warga) return jawabanError(404, "Data warga tidak ditemukan.");
  if (warga.status_tinggal === "pindah") return jawabanError(400, "Warga berstatus pindah tidak ditagih.");

  const daftar = daftarBulan(mulai.bulan, mulai.tahun, jumlah);

  // Cek bulan yang sudah dibayar sebelum mencatat apa pun
  const sudahDibayar = daftar.filter((p) =>
    db.prepare("SELECT 1 FROM pembayaran WHERE warga_id = ? AND bulan = ? AND tahun = ?").get(wargaId, p.bulan, p.tahun)
  );
  if (sudahDibayar.length > 0) {
    const daftarTeks = sudahDibayar.map((p) => `${NAMA_BULAN[p.bulan - 1]} ${p.tahun}`).join(", ");
    return jawabanError(409, `Sudah dibayar: ${daftarTeks}. Tidak ada yang dicatat, silakan pilih bulan lain.`);
  }

  const standar = (db.prepare("SELECT nominal_standar FROM iuran ORDER BY id LIMIT 1").get() as { nominal_standar: number } | undefined)?.nominal_standar ?? 0;
  const tanggal = tanggalHariIni();

  db.exec("BEGIN");
  try {
    const simpan = db.prepare(
      "INSERT INTO pembayaran (warga_id, bulan, tahun, jumlah, tanggal_bayar, dicatat_oleh) VALUES (?, ?, ?, ?, ?, ?)"
    );
    let total = 0;
    for (const p of daftar) {
      const khusus = db
        .prepare("SELECT nominal FROM tagihan_warga WHERE warga_id = ? AND bulan = ? AND tahun = ?")
        .get(wargaId, p.bulan, p.tahun) as { nominal: number | null } | undefined;
      const nominal = khusus?.nominal ?? standar;
      simpan.run(wargaId, p.bulan, p.tahun, nominal, tanggal, hasil.pengguna.id);
      total += nominal;
    }
    const awal = daftar[0];
    const akhir = daftar[daftar.length - 1];
    const rentang = daftar.length === 1
      ? `${NAMA_BULAN[awal.bulan - 1]} ${awal.tahun}`
      : `${NAMA_BULAN[awal.bulan - 1]} ${awal.tahun} s.d. ${NAMA_BULAN[akhir.bulan - 1]} ${akhir.tahun}`;
    catatRiwayat(
      hasil.pengguna.id,
      `Mencatat pembayaran iuran ${warga.nama}: ${daftar.length} bulan (${rentang}), total Rp${total.toLocaleString("id-ID")}`,
      "pembayaran"
    );
    db.exec("COMMIT");
    return Response.json(
      { pesan: `Pembayaran ${daftar.length} bulan berhasil dicatat.`, total },
      { status: 201 }
    );
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
