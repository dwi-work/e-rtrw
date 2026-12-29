"use client";

// Beranda: kartu ringkasan bulan ini dan grafik pembayaran 12 bulan terakhir.
import { useEffect, useState } from "react";
import { Users, Receipt, CheckCircle2, CircleAlert } from "lucide-react";
import GrafikPembayaran from "@/components/grafik-pembayaran";
import { GAYA_HALAMAN, GAYA_JUDUL, GAYA_KETERANGAN } from "@/lib/gaya";

type Beranda = {
  bulan: number;
  tahun: number;
  kartu: { warga_aktif: number; tagihan_bulan_ini: number; sudah_bayar: number; belum_bayar: number };
  grafik: { label: string; total: number; jumlah_bayar: number }[];
  pengguna: { nama: string; peran: string };
  peringatanPasswordAwal: boolean;
};

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export default function HalamanBeranda() {
  const [data, setData] = useState<Beranda | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/beranda")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.pesan ?? "Gagal memuat beranda.");
        setData(d);
      })
      .catch((err) => setPesanError(err.message));
  }, []);

  if (pesanError) return <main className={GAYA_HALAMAN}><p role="alert" className="text-red-700">{pesanError}</p></main>;
  if (!data) return <main className={GAYA_HALAMAN}><p className="text-teks/70">Memuat...</p></main>;

  const kartu = [
    { label: "Warga aktif", nilai: data.kartu.warga_aktif, ikon: Users, warna: "text-teks" },
    { label: `Tagihan ${NAMA_BULAN[data.bulan - 1]}`, nilai: data.kartu.tagihan_bulan_ini, ikon: Receipt, warna: "text-teks" },
    { label: "Sudah bayar", nilai: data.kartu.sudah_bayar, ikon: CheckCircle2, warna: "text-aksen" },
    { label: "Belum bayar", nilai: data.kartu.belum_bayar, ikon: CircleAlert, warna: "text-amber-800" },
  ];

  return (
    <main className={GAYA_HALAMAN}>
      <div>
        <h1 className={GAYA_JUDUL}>Beranda</h1>
        <p className={GAYA_KETERANGAN}>
          Masuk sebagai {data.pengguna.nama}. Ringkasan iuran {NAMA_BULAN[data.bulan - 1]} {data.tahun}.
        </p>
      </div>

      {data.peringatanPasswordAwal && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          Password akun admin masih memakai password awal. Ganti segera setelah pengecekan selesai.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kartu.map((k) => (
          <div key={k.label} className="rounded-xl bg-kartu p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className={GAYA_KETERANGAN}>{k.label}</p>
              <k.ikon className={`h-4 w-4 ${k.warna} opacity-70`} />
            </div>
            <p className={`mt-2 text-2xl font-bold ${k.warna}`}>{k.nilai}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-kartu p-4 shadow-sm md:p-6">
        <h2 className="font-semibold">Pembayaran iuran per bulan</h2>
        <p className={`${GAYA_KETERANGAN} mb-4`}>Total uang yang masuk, 12 bulan terakhir.</p>
        <GrafikPembayaran data={data.grafik} />
      </div>
    </main>
  );
}
