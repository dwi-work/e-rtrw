"use client";

// Halaman Data Warga: daftar, pencarian, tambah, dan ubah data warga.
import { useEffect, useState } from "react";
import { Search, Plus, Pencil } from "lucide-react";
import FormWarga, { type WargaForm } from "@/components/form-warga";
import Modal from "@/components/modal";
import { GAYA_HALAMAN, GAYA_JUDUL, GAYA_KETERANGAN, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Warga = WargaForm & { id: number };

const LABEL_STATUS: Record<string, string> = { tetap: "Tetap", kontrak: "Kontrak", pindah: "Pindah" };
const PERAN_BOLEH_UBAH = ["admin", "ketua_rt", "sekretaris"];

export default function HalamanWarga() {
  const [q, setQ] = useState("");
  const [daftar, setDaftar] = useState<Warga[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [versi, setVersi] = useState(0); // naik setiap data berubah, supaya daftar dimuat ulang
  const [peran, setPeran] = useState<string | null>(null);
  const [formAktif, setFormAktif] = useState<{ mode: "tambah" } | { mode: "ubah"; warga: Warga } | null>(null);
  const [notifikasi, setNotifikasi] = useState<string | null>(null);

  const bolehUbah = peran !== null && PERAN_BOLEH_UBAH.includes(peran);

  useEffect(() => {
    fetch("/api/saya").then((r) => r.json()).then((d) => setPeran(d.pengguna?.peran ?? null));
  }, []);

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
  }, [q, versi]);

  function selesaiSimpan(pesan: string) {
    setFormAktif(null);
    setNotifikasi(pesan);
    setVersi((v) => v + 1);
  }

  return (
    <main className={GAYA_HALAMAN}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className={GAYA_JUDUL}>Data Warga</h1>
          <p className={GAYA_KETERANGAN}>Cari berdasarkan nama, blok/nomor rumah, atau nomor KK.</p>
        </div>
        {bolehUbah && !formAktif && (
          <button
            onClick={() => { setNotifikasi(null); setFormAktif({ mode: "tambah" }); }}
            className={`shrink-0 `}
          >
            <Plus className="h-4 w-4" /> Tambah
          </button>
        )}
      </div>

      {notifikasi && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{notifikasi}</p>
      )}

      <Modal
        judul={formAktif?.mode === "ubah" ? "Ubah Data Warga" : "Tambah Warga"}
        terbuka={formAktif !== null}
        onTutup={() => setFormAktif(null)}
      >
        {formAktif && (
          <FormWarga
            awal={formAktif.mode === "ubah" ? formAktif.warga : undefined}
            onBatal={() => setFormAktif(null)}
            onSelesai={() => selesaiSimpan(formAktif.mode === "tambah" ? "Data warga berhasil ditambahkan." : "Data warga berhasil diperbarui.")}
          />
        )}
      </Modal>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teks/50" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari warga..."
          aria-label="Cari warga"
          className="h-10 w-full rounded-md border border-teks/20 bg-kartu pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-aksen/40"
        />
      </div>

      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      {sedangMemuat && daftar.length === 0 && <p className="text-sm text-teks/70">Memuat data...</p>}

      {!sedangMemuat && !pesanError && daftar.length === 0 && (
        <p className="rounded-md bg-kartu p-4 text-sm text-teks/70">
          {q ? `Tidak ada warga yang cocok dengan "${q}".` : "Belum ada data warga."}
        </p>
      )}

      {daftar.length > 0 && (
        <>
          <div className="hidden overflow-x-auto rounded-xl bg-kartu shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-teks/10 text-teks/70">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Blok/No. Rumah</th>
                  <th className="px-4 py-3 font-medium">Nomor KK</th>
                  <th className="px-4 py-3 font-medium">Nomor HP</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  {bolehUbah && <th className="px-4 py-3" />}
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
                    {bolehUbah && (
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => { setNotifikasi(null); setFormAktif({ mode: "ubah", warga: w }); }} className="inline-flex items-center gap-1 text-aksen hover:underline">
                          <Pencil className="h-3.5 w-3.5" /> Ubah
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {daftar.map((w) => (
              <div key={w.id} className="rounded-xl bg-kartu p-4 shadow-sm">
                <p className="font-semibold">{w.nama}</p>
                <p className="text-sm text-teks/70">Blok/No. {w.blok_rumah}</p>
                <p className="text-sm text-teks/70">KK: {w.nomor_kk}</p>
                <p className="text-sm text-teks/70">HP: {w.nomor_hp ?? "-"}</p>
                <p className="mt-1 text-sm">Status: {LABEL_STATUS[w.status_tinggal] ?? w.status_tinggal}</p>
                {bolehUbah && (
                  <button onClick={() => { setNotifikasi(null); setFormAktif({ mode: "ubah", warga: w }); }} className="mt-2 inline-flex items-center gap-1 text-sm text-aksen">
                    <Pencil className="h-3.5 w-3.5" /> Ubah
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
