"use client";

// Pengaturan kop surat: logo, 4 baris kop, lingkungan (RT/RW), kota, dan nama penanda tangan.
import { useEffect, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { GAYA_INPUT, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_SEKUNDER, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";
import Akordeon from "@/components/akordeon";

const BATAS_BYTE = 500 * 1024;
const TIPE_BOLEH = ["image/png", "image/jpeg", "image/webp"];
const LABEL_BARIS = ["Baris 1 (instansi tingkat atas)", "Baris 2 (kecamatan)", "Baris 3 (nama desa/kelurahan, dicetak besar)", "Baris 4 (alamat dan kode pos)"];

export default function KopSurat() {
  const [baris, setBaris] = useState<string[]>(["", "", "", ""]);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoBaru, setLogoBaru] = useState<string | null | undefined>(undefined);
  const [lingkungan, setLingkungan] = useState<"RT" | "RW">("RT");
  const [kota, setKota] = useState("");
  const [namaRt, setNamaRt] = useState("");
  const [namaRw, setNamaRw] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  useEffect(() => {
    fetch("/api/kop").then((r) => r.json()).then((d) => {
      setBaris([...d.baris]);
      setLogo(d.logo);
      setLingkungan(d.jenis_lingkungan ?? "RT");
      setKota(d.kota ?? "");
      setNamaRt(d.nama_ketua_rt ?? "");
      setNamaRw(d.nama_ketua_rw ?? "");
    });
  }, []);

  function pilihLogo(e: React.ChangeEvent<HTMLInputElement>) {
    setPesanError(null);
    const berkas = e.target.files?.[0];
    if (!berkas) return;
    if (!TIPE_BOLEH.includes(berkas.type)) return setPesanError("Logo harus berformat PNG, JPG, atau WebP.");
    if (berkas.size > BATAS_BYTE) return setPesanError("Ukuran logo maksimal 500 KB.");
    const pembaca = new FileReader();
    pembaca.onload = () => {
      const hasil = String(pembaca.result);
      setLogo(hasil);
      setLogoBaru(hasil);
    };
    pembaca.readAsDataURL(berkas);
  }

  function hapusLogo() {
    setLogo(null);
    setLogoBaru(null);
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    setPesanError(null);
    setSedangKirim(true);
    const body: Record<string, unknown> = {
      baris,
      kota,
      jenis_lingkungan: lingkungan,
      nama_ketua_rt: namaRt,
      nama_ketua_rw: namaRw,
    };
    if (logoBaru !== undefined) body.logo = logoBaru;
    const respons = await fetch("/api/kop", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const d = await respons.json();
    setSedangKirim(false);
    if (!respons.ok) {
      setPesanError(d.pesan ?? "Gagal menyimpan kop surat.");
      return;
    }
    setLogoBaru(undefined);
    setPesan(d.pesan);
  }

  return (
    <form onSubmit={simpan} className="space-y-6 rounded-xl bg-kartu p-4 shadow-sm md:p-6">
      <div>
        <h2 className="font-semibold">Kop surat dan logo</h2>
        <p className={GAYA_KETERANGAN}>Tampil di bagian atas setiap surat yang dicetak.</p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="flex w-full flex-col gap-2 md:w-48">
          <span className={GAYA_LABEL}>Logo</span>
          <div className="flex h-28 items-center justify-center overflow-hidden rounded-md border border-dashed border-teks/30 bg-white">
            {logo ? <img src={logo} alt="Logo saat ini" className="h-full w-full object-contain p-2" /> : <span className="text-xs text-teks/50">Belum ada logo</span>}
          </div>
          <div className="flex gap-2">
            <label className={`${GAYA_TOMBOL_SEKUNDER} cursor-pointer gap-1 text-xs`}>
              <ImagePlus className="h-3.5 w-3.5" /> Pilih logo
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pilihLogo} />
            </label>
            {logo && (
              <button type="button" onClick={hapusLogo} className={`${GAYA_TOMBOL_SEKUNDER} gap-1 text-xs text-red-700`}>
                <Trash2 className="h-3.5 w-3.5" /> Hapus
              </button>
            )}
          </div>
          <p className="text-xs text-teks/60">PNG, JPG, atau WebP. Maksimal 500 KB.</p>
        </div>

        <div className="grid flex-1 gap-3">
          {baris.map((teks, i) => (
            <div key={i} className="flex flex-col gap-1">
              <label htmlFor={`kop-${i}`} className={GAYA_LABEL}>{LABEL_BARIS[i]}</label>
              <input
                id={`kop-${i}`}
                className={GAYA_INPUT}
                value={teks}
                maxLength={120}
                onChange={(e) => setBaris((b) => b.map((x, j) => (j === i ? e.target.value : x)))}
              />
            </div>
          ))}
        </div>
      </div>

      <Akordeon judul="Lingkungan dan penanda tangan">
      <div className="grid gap-4 md:grid-cols-2">
        <fieldset className="flex flex-col gap-2">
          <legend className={GAYA_LABEL}>Lingkungan</legend>
          <div className="flex gap-4">
            {(["RT", "RW"] as const).map((l) => (
              <label key={l} className="flex h-10 items-center gap-2 text-sm">
                <input type="radio" name="lingkungan" value={l} checked={lingkungan === l} onChange={() => setLingkungan(l)} className="h-4 w-4" />
                Pengurus {l}
              </label>
            ))}
          </div>
          <p className="text-xs text-teks/60">Teks surat akan berbunyi "pengurus lingkungan {lingkungan}".</p>
        </fieldset>

        <div className="flex flex-col gap-1">
          <label htmlFor="kota" className={GAYA_LABEL}>Kota (untuk tanggal surat)</label>
          <input id="kota" className={GAYA_INPUT} value={kota} maxLength={60} placeholder="Contoh: Malang" onChange={(e) => setKota(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="nama-rt" className={GAYA_LABEL}>Nama Ketua RT</label>
          <input id="nama-rt" className={GAYA_INPUT} value={namaRt} maxLength={60} onChange={(e) => setNamaRt(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="nama-rw" className={GAYA_LABEL}>Nama Ketua RW</label>
          <input id="nama-rw" className={GAYA_INPUT} value={namaRw} maxLength={60} onChange={(e) => setNamaRw(e.target.value)} />
        </div>
      </div>
      </Akordeon>

      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}
      {pesan && <p role="status" className="text-sm text-green-800">{pesan}</p>}

      <button type="submit" disabled={sedangKirim} className={GAYA_TOMBOL_UTAMA}>
        {sedangKirim ? "Menyimpan..." : "Simpan kop"}
      </button>
    </form>
  );
}
