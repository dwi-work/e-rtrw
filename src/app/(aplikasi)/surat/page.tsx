"use client";

// Halaman Surat: daftar surat, pembuatan surat baru, cetak, dan hapus.
import { useEffect, useState } from "react";
import Link from "next/link";
import { FilePlus, Printer, Trash2 } from "lucide-react";
import Modal from "@/components/modal";
import { GAYA_HALAMAN, GAYA_INPUT, GAYA_JUDUL, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_SEKUNDER, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Surat = { id: number; nomor_surat: string; nama_jenis: string; nama: string; blok_rumah: string; tanggal_dibuat: string; penanda_tangan: string };
type Warga = { id: number; nama: string; blok_rumah: string; status_tinggal: string };
type JenisSurat = { jenis_surat: string; nama: string };


export default function HalamanSurat() {
  const [peran, setPeran] = useState<string | null>(null);
  const [izin, setIzin] = useState<string[]>([]);
  const [daftar, setDaftar] = useState<Surat[]>([]);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [notifikasi, setNotifikasi] = useState<string | null>(null);
  const [versi, setVersi] = useState(0);
  const [formTerbuka, setFormTerbuka] = useState(false);

  const bolehBuat = izin.includes("surat.buat");
  const bolehHapus = izin.includes("surat.hapus");

  useEffect(() => {
    fetch("/api/saya").then((r) => r.json()).then((d) => { setPeran(d.pengguna?.peran ?? null); setIzin(d.izin ?? []); });
  }, []);

  useEffect(() => {
    fetch("/api/surat")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.pesan ?? "Gagal memuat surat.");
        setDaftar(d.surat);
      })
      .catch((err) => setPesanError(err.message));
  }, [versi]);

  async function hapusSurat(s: Surat) {
    if (!window.confirm(`Hapus surat ${s.nomor_surat} untuk ${s.nama}? Tindakan ini tidak bisa dibatalkan.`)) return;
    setNotifikasi(null);
    const respons = await fetch(`/api/surat/${s.id}`, { method: "DELETE" });
    const d = await respons.json();
    if (!respons.ok) {
      setPesanError(d.pesan ?? "Gagal menghapus surat.");
      return;
    }
    setPesanError(null);
    setNotifikasi(`Surat ${s.nomor_surat} berhasil dihapus.`);
    setVersi((v) => v + 1);
  }

  return (
    <main className={GAYA_HALAMAN}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className={GAYA_JUDUL}>Surat</h1>
          <p className={GAYA_KETERANGAN}>Daftar surat yang sudah dibuat, yang terbaru di atas.</p>
        </div>
        {bolehBuat && (
          <button onClick={() => { setNotifikasi(null); setFormTerbuka(true); }} className={`shrink-0 ${GAYA_TOMBOL_UTAMA}`}>
            <FilePlus className="h-4 w-4" /> Buat surat
          </button>
        )}
      </div>

      {notifikasi && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{notifikasi}</p>}
      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      {!pesanError && daftar.length === 0 && (
        <p className="rounded-md bg-kartu p-4 text-sm text-teks/70">Belum ada surat yang dibuat.</p>
      )}

      {daftar.length > 0 && (
        <>
          <div className="hidden overflow-x-auto rounded-xl bg-kartu shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-teks/10 text-teks/70">
                <tr>
                  <th className="px-4 py-3 font-medium">Nomor</th>
                  <th className="px-4 py-3 font-medium">Jenis surat</th>
                  <th className="px-4 py-3 font-medium">Untuk warga</th>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {daftar.map((s) => (
                  <tr key={s.id} className="border-b border-teks/5 last:border-0">
                    <td className="px-4 py-3 font-medium">{s.nomor_surat}</td>
                    <td className="px-4 py-3">{s.nama_jenis}</td>
                    <td className="px-4 py-3">{s.nama} ({s.blok_rumah})</td>
                    <td className="px-4 py-3">{s.tanggal_dibuat}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-4">
                        <Link href={`/cetak/${s.id}`} className="inline-flex items-center gap-1 text-aksen hover:underline">
                          <Printer className="h-3.5 w-3.5" /> Cetak
                        </Link>
                        {bolehHapus && (
                          <button onClick={() => hapusSurat(s)} className="inline-flex items-center gap-1 text-red-700 hover:underline">
                            <Trash2 className="h-3.5 w-3.5" /> Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {daftar.map((s) => (
              <div key={s.id} className="rounded-xl bg-kartu p-4 shadow-sm">
                <p className="text-sm font-semibold">{s.nomor_surat}</p>
                <p className="text-sm">{s.nama_jenis}</p>
                <p className={GAYA_KETERANGAN}>{s.nama} ({s.blok_rumah}) · {s.tanggal_dibuat}</p>
                <div className="mt-2 flex gap-4">
                  <Link href={`/cetak/${s.id}`} className="inline-flex items-center gap-1 text-sm text-aksen">
                    <Printer className="h-3.5 w-3.5" /> Cetak
                  </Link>
                  {bolehHapus && (
                    <button onClick={() => hapusSurat(s)} className="inline-flex items-center gap-1 text-sm text-red-700">
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal judul="Buat surat" terbuka={formTerbuka} onTutup={() => setFormTerbuka(false)}>
        {formTerbuka && (
          <FormSurat
            atasNamaDiizinkan={izin.includes("surat.atas_nama")}
            onSelesai={(pesan) => {
              setFormTerbuka(false);
              setNotifikasi(pesan);
              setVersi((v) => v + 1);
            }}
            onBatal={() => setFormTerbuka(false)}
          />
        )}
      </Modal>
    </main>
  );
}

function FormSurat({ atasNamaDiizinkan, onSelesai, onBatal }: { atasNamaDiizinkan: boolean; onSelesai: (pesan: string) => void; onBatal: () => void }) {
  const [jenis, setJenis] = useState<JenisSurat[]>([]);
  const [warga, setWarga] = useState<Warga[]>([]);
  const [jenisPilih, setJenisPilih] = useState("");
  const [wargaPilih, setWargaPilih] = useState("");
  const [aN, setAN] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  useEffect(() => {
    fetch("/api/surat/jenis").then((r) => r.json()).then((d) => {
      if (d.jenis) setJenis(d.jenis);
    });
    fetch("/api/warga").then((r) => r.json()).then((d) => setWarga((d.warga ?? []).filter((w: Warga) => w.status_tinggal !== "pindah")));
  }, []);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    setSedangKirim(true);
    const respons = await fetch("/api/surat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jenis_surat: jenisPilih, warga_id: Number(wargaPilih), atas_nama_ketua: aN }),
    });
    const d = await respons.json();
    setSedangKirim(false);
    if (!respons.ok) {
      setPesan(d.pesan ?? "Gagal membuat surat.");
      return;
    }
    onSelesai(`Surat ${d.nomor_surat} berhasil dibuat.`);
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="jenis" className={GAYA_LABEL}>Jenis surat</label>
        <select id="jenis" className={GAYA_INPUT} value={jenisPilih} onChange={(e) => setJenisPilih(e.target.value)} required>
          <option value="">Pilih jenis surat</option>
          {jenis.map((j) => <option key={j.jenis_surat} value={j.jenis_surat}>{j.nama}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="warga" className={GAYA_LABEL}>Untuk warga</label>
        <select id="warga" className={GAYA_INPUT} value={wargaPilih} onChange={(e) => setWargaPilih(e.target.value)} required>
          <option value="">Pilih warga</option>
          {warga.map((w) => <option key={w.id} value={w.id}>{w.nama} ({w.blok_rumah})</option>)}
        </select>
        <p className="text-xs text-teks/60">Warga belum ada di daftar? Catat dulu di menu Data Warga.</p>
      </div>

      {atasNamaDiizinkan && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={aN} onChange={(e) => setAN(e.target.checked)} />
          Atas nama ketua (tercetak "a.n.")
        </label>
      )}

      {pesan && <p role="alert" className="text-sm text-red-700">{pesan}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={sedangKirim} className={GAYA_TOMBOL_UTAMA}>
          {sedangKirim ? "Membuat..." : "Buat surat"}
        </button>
        <button type="button" onClick={onBatal} className={GAYA_TOMBOL_SEKUNDER}>Batal</button>
      </div>
    </form>
  );
}
