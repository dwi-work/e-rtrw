"use client";

// Halaman Data Warga: daftar warga dengan kotak pencarian.
// Tambah dan ubah data dikerjakan di Tahap 5.
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

type Warga = {
  id: number;
  nama: string;
  blok_rumah: string;
  nomor_kk: string;
  nomor_hp: string | null;
  status_tinggal: string;
};

const LABEL_STATUS: Record<string, string> = {
  tetap: "Tetap",
  kontrak: "Kontrak",
  pindah: "Pindah",
};

export default function HalamanWarga() {
  const [q, setQ] = useState("");
  const [daftar, setDaftar] = useState<Warga[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);

  // Ambil ulang daftar setiap kata pencarian berubah
  useEffect(() => {
    const kendali = new AbortController();
    setSedangMemuat(true);
    setPesanError(null);

    fetch(`/api/warga?q=${encodeURIComponent(q)}`, { signal: kendali.signal })
      .then(async (respons) => {
        const data = await respons.json();
        if (!respons.ok) throw new Error(data.pesan ?? "Gagal memuat data.");
        setDaftar(data.warga);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setPesanError(err.message);
      })
      .finally(() => setSedangMemuat(false));

    return () => kendali.abort();
  }, [q]);

  return (
    <main className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-bold text-teks">Data Warga</h1>
        <p className="text-sm text-teks/70">Cari berdasarkan nama, blok/nomor rumah, atau nomor KK.</p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teks/50" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari warga..."
          aria-label="Cari warga"
          className="w-full rounded-md border border-teks/20 bg-kartu py-2 pl-9 pr-3"
        />
      </div>

      {pesanError && (
        <p role="alert" className="text-sm text-red-700">{pesanError}</p>
      )}

      {sedangMemuat && daftar.length === 0 && (
        <p className="text-sm text-teks/70">Memuat data...</p>
      )}

      {!sedangMemuat && !pesanError && daftar.length === 0 && (
        <p className="rounded-md bg-kartu p-4 text-sm text-teks/70">
          {q ? `Tidak ada warga yang cocok dengan "${q}".` : "Belum ada data warga."}
        </p>
      )}

      {daftar.length > 0 && (
        <>
          {/* Tampilan tabel untuk layar lebar */}
          <div className="hidden overflow-x-auto rounded-xl bg-kartu shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-teks/10 text-teks/70">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Blok/No. Rumah</th>
                  <th className="px-4 py-3 font-medium">Nomor KK</th>
                  <th className="px-4 py-3 font-medium">Nomor HP</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {daftar.map((w) => (
                  <tr key={w.id} className="border-b border-teks/5 last:border-0">
                    <td className="px-4 py-3 font-medium">{w.nama}</td>
                    <td className="px-4 py-3">{w.blok_rumah}</td>
                    <td className="px-4 py-3">{w.nomor_kk}</td>
                    <td className="px-4 py-3">{w.nomor_hp ?? "-"}</td>
                    <td className="px-4 py-3">{LABEL_STATUS[w.status_tinggal] ?? w.status_tinggal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tampilan kartu untuk HP */}
          <div className="space-y-3 md:hidden">
            {daftar.map((w) => (
              <div key={w.id} className="rounded-xl bg-kartu p-4 shadow-sm">
                <p className="font-semibold">{w.nama}</p>
                <p className="text-sm text-teks/70">Blok/No. {w.blok_rumah}</p>
                <p className="text-sm text-teks/70">KK: {w.nomor_kk}</p>
                <p className="text-sm text-teks/70">HP: {w.nomor_hp ?? "-"}</p>
                <p className="mt-1 text-sm">Status: {LABEL_STATUS[w.status_tinggal] ?? w.status_tinggal}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
