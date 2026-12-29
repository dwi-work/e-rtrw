import { wajibIzin } from "@/lib/izin";
// GET /api/iuran/tagihan?bulan=&tahun=&hanya_belum=1
//   Daftar tagihan iuran per bulan dan status bayar. Warga berstatus "pindah" tidak ditagih.
// PUT /api/iuran/tagihan
//   Atur nominal khusus satu warga untuk satu bulan (nominal kosong = kembali ke standar).
//   Hanya admin dan ketua RT. Setiap perubahan dicatat di riwayat.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { catatRiwayat } from "@/lib/riwayat";
import { cekBulanTahun, cekNominal } from "@/lib/validasi-iuran";

export async function GET(request: Request) {
  const hasil = await wajibIzin("iuran.lihat");
  if ("respons" in hasil) return hasil.respons;

  const url = new URL(request.url);
  const periode = cekBulanTahun(url.searchParams.get("bulan"), url.searchParams.get("tahun"));
  if (!periode) return jawabanError(400, "Bulan (1-12) dan tahun wajib diisi dengan benar.");
  const hanyaBelum = url.searchParams.get("hanya_belum") === "1";

  const db = getDb();
  const iuran = db.prepare("SELECT nominal_standar FROM iuran ORDER BY id LIMIT 1").get() as
    | { nominal_standar: number }
    | undefined;
  const standar = iuran?.nominal_standar ?? 0;

  const baris = db
    .prepare(
      `SELECT w.id, w.nama, w.blok_rumah, t.nominal AS nominal_khusus,
              p.jumlah AS jumlah_bayar, p.tanggal_bayar
       FROM warga w
       LEFT JOIN tagihan_warga t ON t.warga_id = w.id AND t.bulan = ? AND t.tahun = ?
       LEFT JOIN pembayaran p ON p.warga_id = w.id AND p.bulan = ? AND p.tahun = ?
       WHERE w.status_tinggal != 'pindah'
       ORDER BY w.blok_rumah, w.nama`
    )
    .all(periode.bulan, periode.tahun, periode.bulan, periode.tahun) as {
    id: number;
    nama: string;
    blok_rumah: string;
    nominal_khusus: number | null;
    jumlah_bayar: number | null;
    tanggal_bayar: string | null;
  }[];

  const semua = baris.map((b) => ({
    warga_id: b.id,
    nama: b.nama,
    blok_rumah: b.blok_rumah,
    nominal: b.nominal_khusus ?? standar,
    nominal_khusus: b.nominal_khusus !== null,
    sudah_bayar: b.jumlah_bayar !== null,
    tanggal_bayar: b.tanggal_bayar,
  }));

  const daftar = hanyaBelum ? semua.filter((t) => !t.sudah_bayar) : semua;
  const sudah = semua.filter((t) => t.sudah_bayar).length;

  return Response.json({
    bulan: periode.bulan,
    tahun: periode.tahun,
    nominal_standar: standar,
    ringkasan: { total: semua.length, sudah_bayar: sudah, belum_bayar: semua.length - sudah },
    tagihan: daftar,
  });
}

export async function PUT(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("iuran.nominal");
  if ("respons" in hasil) return hasil.respons;

  let data: { warga_id?: unknown; bulan?: unknown; tahun?: unknown; nominal?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const periode = cekBulanTahun(data.bulan, data.tahun);
  if (!periode) return jawabanError(400, "Bulan (1-12) dan tahun wajib diisi dengan benar.");
  const nominal = cekNominal(data.nominal);
  if (nominal.pesan) return jawabanError(400, nominal.pesan);

  const db = getDb();
  const wargaId = Number(data.warga_id);
  const warga = db.prepare("SELECT nama FROM warga WHERE id = ?").get(wargaId) as { nama: string } | undefined;
  if (!warga) return jawabanError(404, "Data warga tidak ditemukan.");

  db.exec("BEGIN");
  try {
    if (nominal.nilai === null) {
      db.prepare("DELETE FROM tagihan_warga WHERE warga_id = ? AND bulan = ? AND tahun = ?").run(wargaId, periode.bulan, periode.tahun);
      catatRiwayat(hasil.pengguna.id, `Mengembalikan nominal iuran ${warga.nama} ke standar (${periode.bulan}/${periode.tahun})`, "tagihan_warga");
    } else {
      db.prepare(
        `INSERT INTO tagihan_warga (warga_id, nominal, bulan, tahun) VALUES (?, ?, ?, ?)
         ON CONFLICT (warga_id, bulan, tahun) DO UPDATE SET nominal = excluded.nominal`
      ).run(wargaId, nominal.nilai, periode.bulan, periode.tahun);
      catatRiwayat(hasil.pengguna.id, `Mengubah nominal iuran ${warga.nama} menjadi Rp${nominal.nilai.toLocaleString("id-ID")} (${periode.bulan}/${periode.tahun})`, "tagihan_warga");
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return Response.json({ pesan: "Nominal iuran berhasil diperbarui." });
}
