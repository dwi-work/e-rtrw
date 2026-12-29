"use client";

// Halaman riwayat perubahan: siapa mengubah apa dan kapan (hanya admin dan ketua RT).
import { useEffect, useState } from "react";
import { GAYA_HALAMAN, GAYA_JUDUL, GAYA_KETERANGAN } from "@/lib/gaya";

type Baris = { id: number; waktu: string; aksi: string; tabel: string; pengguna: string };

export default function HalamanRiwayat() {
  const [daftar, setDaftar] = useState<Baris[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/riwayat")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.pesan ?? "Gagal memuat riwayat.");
        setDaftar(data.riwayat);
      })
      .catch((err) => setPesanError(err.message))
      .finally(() => setSedangMemuat(false));
  }, []);

  function formatWaktu(iso: string) {
    return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  }

  return (
    <main className={GAYA_HALAMAN}>
      <div>
        <h1 className={GAYA_JUDUL}>Riwayat Perubahan</h1>
        <p className={GAYA_KETERANGAN}>Setiap tambah dan ubah data tercatat di sini, yang terbaru di atas.</p>
      </div>

      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}
      {sedangMemuat && <p className="text-sm text-teks/70">Memuat riwayat...</p>}

      {!sedangMemuat && !pesanError && daftar.length === 0 && (
        <p className="rounded-md bg-kartu p-4 text-sm text-teks/70">Belum ada perubahan yang tercatat.</p>
      )}

      {daftar.length > 0 && (
        <div className="overflow-x-auto rounded-xl bg-kartu shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-teks/10 text-teks/70">
              <tr>
                <th className="px-4 py-3 font-medium">Waktu</th>
                <th className="px-4 py-3 font-medium">Pengguna</th>
                <th className="px-4 py-3 font-medium">Perubahan</th>
                <th className="px-4 py-3 font-medium">Tabel</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((b) => (
                <tr key={b.id} className="border-b border-teks/5 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3">{formatWaktu(b.waktu)}</td>
                  <td className="px-4 py-3">{b.pengguna}</td>
                  <td className="px-4 py-3">{b.aksi}</td>
                  <td className="px-4 py-3">{b.tabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
