// GET /api/beranda: ringkasan kartu untuk bulan ini dan grafik pembayaran 12 bulan terakhir.
// Semua peran yang sudah login boleh melihat.
import { getDb } from "@/lib/database";
import { passwordAwalMasihDipakai, wajibLogin } from "@/lib/auth";
import { tanggalHariIni } from "@/lib/validasi-iuran";

const NAMA_BULAN_SINGKAT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export async function GET() {
  const hasil = await wajibLogin();
  if ("respons" in hasil) return hasil.respons;

  const db = getDb();
  const [tahunIni, bulanIni] = tanggalHariIni().split("-").map(Number);

  // Warga aktif = semua warga yang tidak berstatus pindah
  const aktif = (db.prepare("SELECT COUNT(*) AS n FROM warga WHERE status_tinggal != 'pindah'").get() as { n: number }).n;

  const sudahBulanIni = (db
    .prepare(
      `SELECT COUNT(*) AS n FROM pembayaran p
       JOIN warga w ON w.id = p.warga_id
       WHERE p.bulan = ? AND p.tahun = ? AND w.status_tinggal != 'pindah'`
    )
    .get(bulanIni, tahunIni) as { n: number }).n;

  // Grafik: total pembayaran per bulan untuk 12 bulan terakhir (termasuk bulan ini)
  const totalPerBulan = db
    .prepare(
      `SELECT tahun, bulan, SUM(jumlah) AS total, COUNT(*) AS jumlah_bayar
       FROM pembayaran GROUP BY tahun, bulan`
    )
    .all() as { tahun: number; bulan: number; total: number; jumlah_bayar: number }[];

  const grafik = [];
  for (let i = 11; i >= 0; i--) {
    const indeks = bulanIni - 1 - i;
    const bulan = ((indeks % 12) + 12) % 12 + 1;
    const tahun = tahunIni + Math.floor(indeks / 12);
    const data = totalPerBulan.find((r) => r.bulan === bulan && r.tahun === tahun);
    grafik.push({
      label: `${NAMA_BULAN_SINGKAT[bulan - 1]} ${String(tahun).slice(2)}`,
      total: data?.total ?? 0,
      jumlah_bayar: data?.jumlah_bayar ?? 0,
    });
  }

  return Response.json({
    bulan: bulanIni,
    tahun: tahunIni,
    kartu: {
      warga_aktif: aktif,
      tagihan_bulan_ini: aktif,
      sudah_bayar: sudahBulanIni,
      belum_bayar: aktif - sudahBulanIni,
    },
    grafik,
    pengguna: hasil.pengguna,
    peringatanPasswordAwal: passwordAwalMasihDipakai(hasil.pengguna.id),
  });
}
