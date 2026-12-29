"use client";

// Formulir tambah dan ubah data warga. Dipakai di halaman Data Warga.
import { useState } from "react";

export type WargaForm = {
  id?: number;
  nama: string;
  blok_rumah: string;
  nomor_kk: string;
  nik: string | null;
  nomor_hp: string | null;
  status_tinggal: string;
  tanggal_lahir: string | null;
  jenis_kelamin: string | null;
};

export default function FormWarga({
  awal,
  onSelesai,
  onBatal,
}: {
  awal?: WargaForm;
  onSelesai: () => void;
  onBatal: () => void;
}) {
  const [nilai, setNilai] = useState({
    nama: awal?.nama ?? "",
    blok_rumah: awal?.blok_rumah ?? "",
    nomor_kk: awal?.nomor_kk ?? "",
    nik: awal?.nik ?? "",
    nomor_hp: awal?.nomor_hp ?? "",
    status_tinggal: awal?.status_tinggal ?? "tetap",
    tanggal_lahir: awal?.tanggal_lahir ?? "",
    jenis_kelamin: awal?.jenis_kelamin ?? "",
  });
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  function ubah(field: keyof typeof nilai, value: string) {
    setNilai((s) => ({ ...s, [field]: value }));
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    setSedangKirim(true);
    const url = awal?.id ? `/api/warga/${awal.id}` : "/api/warga";
    const respons = await fetch(url, {
      method: awal?.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nilai),
    });
    const data = await respons.json();
    setSedangKirim(false);
    if (!respons.ok) {
      setPesan(data.pesan ?? "Gagal menyimpan data.");
      return;
    }
    onSelesai();
  }

  const kelasInput = "w-full rounded-md border border-teks/20 bg-white px-3 py-2";

  return (
    <form onSubmit={simpan} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="nama" className="text-sm font-medium">Nama lengkap *</label>
          <input id="nama" className={kelasInput} value={nilai.nama} onChange={(e) => ubah("nama", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="blok" className="text-sm font-medium">Blok dan nomor rumah *</label>
          <input id="blok" className={kelasInput} value={nilai.blok_rumah} onChange={(e) => ubah("blok_rumah", e.target.value)} placeholder="Contoh: A-01" />
        </div>
        <div className="space-y-1">
          <label htmlFor="kk" className="text-sm font-medium">Nomor KK * (16 digit)</label>
          <input id="kk" inputMode="numeric" className={kelasInput} value={nilai.nomor_kk} onChange={(e) => ubah("nomor_kk", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="nik" className="text-sm font-medium">NIK (opsional, 16 digit)</label>
          <input id="nik" inputMode="numeric" className={kelasInput} value={nilai.nik} onChange={(e) => ubah("nik", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="hp" className="text-sm font-medium">Nomor HP</label>
          <input id="hp" inputMode="numeric" className={kelasInput} value={nilai.nomor_hp} onChange={(e) => ubah("nomor_hp", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="status" className="text-sm font-medium">Status tinggal</label>
          <select id="status" className={kelasInput} value={nilai.status_tinggal} onChange={(e) => ubah("status_tinggal", e.target.value)}>
            <option value="tetap">Tetap</option>
            <option value="kontrak">Kontrak</option>
            <option value="pindah">Pindah</option>
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="lahir" className="text-sm font-medium">Tanggal lahir</label>
          <input id="lahir" type="date" className={kelasInput} value={nilai.tanggal_lahir} onChange={(e) => ubah("tanggal_lahir", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="jk" className="text-sm font-medium">Jenis kelamin</label>
          <select id="jk" className={kelasInput} value={nilai.jenis_kelamin} onChange={(e) => ubah("jenis_kelamin", e.target.value)}>
            <option value="">-</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>
      </div>

      {pesan && <p role="alert" className="text-sm text-red-700">{pesan}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={sedangKirim} className="rounded-md bg-aksen px-4 py-2 font-medium text-white disabled:opacity-60">
          {sedangKirim ? "Menyimpan..." : "Simpan"}
        </button>
        <button type="button" onClick={onBatal} className="rounded-md border border-teks/20 px-4 py-2">
          Batal
        </button>
      </div>
    </form>
  );
}
