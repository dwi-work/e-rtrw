"use client";

// Halaman Iuran: tagihan per bulan, status bayar, dan daftar tunggakan.
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import Modal from "@/components/modal";
import { GAYA_HALAMAN, GAYA_INPUT, GAYA_JUDUL, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_SEKUNDER, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Tagihan = {
  warga_id: number;
  nama: string;
  blok_rumah: string;
  nominal: number;
  nominal_khusus: boolean;
  sudah_bayar: boolean;
  tanggal_bayar: string | null;
};

type Data = {
  nominal_standar: number;
  ringkasan: { total: number; sudah_bayar: number; belum_bayar: number };
  tagihan: Tagihan[];
};

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const PERAN_BOLEH_UBAH = ["admin", "ketua_rt"];

const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export default function HalamanIuran() {
  const sekarang = new Date();
  const [bulan, setBulan] = useState(sekarang.getMonth() + 1);
  const [tahun, setTahun] = useState(sekarang.getFullYear());
  const [hanyaBelum, setHanyaBelum] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [versi, setVersi] = useState(0);
  const [peran, setPeran] = useState<string | null>(null);
  const [ubahDengan, setUbahDengan] = useState<Tagihan | null>(null);
  const [nilaiNominal, setNilaiNominal] = useState("");
  const [pesanForm, setPesanForm] = useState<string | null>(null);
  const [notifikasi, setNotifikasi] = useState<string | null>(null);

  const bolehUbah = peran !== null && PERAN_BOLEH_UBAH.includes(peran);

  useEffect(() => {
    fetch("/api/saya").then((r) => r.json()).then((d) => setPeran(d.pengguna?.peran ?? null));
  }, []);

  useEffect(() => {
    const kendali = new AbortController();
    setPesanError(null);
    const params = new URLSearchParams({ bulan: String(bulan), tahun: String(tahun) });
    if (hanyaBelum) params.set("hanya_belum", "1");

    fetch(`/api/iuran/tagihan?${params}`, { signal: kendali.signal })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.pesan ?? "Gagal memuat tagihan.");
        setData(d);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setPesanError(err.message);
      });

    return () => kendali.abort();
  }, [bulan, tahun, hanyaBelum, versi]);

  function bukaUbah(t: Tagihan) {
    setNotifikasi(null);
    setPesanForm(null);
    setNilaiNominal(String(t.nominal));
    setUbahDengan(t);
  }

  async function simpanNominal(kembalikan: boolean) {
    if (!ubahDengan) return;
    setPesanForm(null);
    const respons = await fetch("/api/iuran/tagihan", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        warga_id: ubahDengan.warga_id,
        bulan,
        tahun,
        nominal: kembalikan ? null : nilaiNominal.trim() === "" ? null : Number(nilaiNominal),
      }),
    });
    const d = await respons.json();
    if (!respons.ok) {
      setPesanForm(d.pesan ?? "Gagal menyimpan.");
      return;
    }
    setUbahDengan(null);
    setNotifikasi(d.pesan);
    setVersi((v) => v + 1);
  }


  return (
    <main className={GAYA_HALAMAN}>
      <div>
        <h1 className={GAYA_JUDUL}>Iuran</h1>
        <p className={GAYA_KETERANGAN}>
          Iuran kebersihan {data ? rupiah(data.nominal_standar) : ""} per bulan. Warga berstatus pindah tidak ditagih.
        </p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <div className="flex w-full flex-col gap-1 md:w-44">
          <label htmlFor="bulan" className={GAYA_LABEL}>Bulan</label>
          <select id="bulan" className={GAYA_INPUT} value={bulan} onChange={(e) => setBulan(Number(e.target.value))}>
            {NAMA_BULAN.map((nama, i) => (
              <option key={nama} value={i + 1}>{nama}</option>
            ))}
          </select>
        </div>
        <div className="flex w-full flex-col gap-1 md:w-32">
          <label htmlFor="tahun" className={GAYA_LABEL}>Tahun</label>
          <input id="tahun" type="number" className={GAYA_INPUT} value={tahun} onChange={(e) => setTahun(Number(e.target.value))} />
        </div>
        <label className="flex h-10 items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={hanyaBelum} onChange={(e) => setHanyaBelum(e.target.checked)} />
          Hanya yang belum bayar
        </label>
      </div>

      {notifikasi && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{notifikasi}</p>}
      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      {data && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-kartu p-4 shadow-sm">
            <p className="text-sm text-teks/70">Total tagihan</p>
            <p className="text-2xl font-bold">{data.ringkasan.total}</p>
          </div>
          <div className="rounded-xl bg-kartu p-4 shadow-sm">
            <p className="text-sm text-teks/70">Sudah bayar</p>
            <p className="text-2xl font-bold text-aksen">{data.ringkasan.sudah_bayar}</p>
          </div>
          <div className="rounded-xl bg-kartu p-4 shadow-sm">
            <p className="text-sm text-teks/70">Belum bayar</p>
            <p className="text-2xl font-bold text-amber-800">{data.ringkasan.belum_bayar}</p>
          </div>
        </div>
      )}

      {data && data.tagihan.length === 0 && (
        <p className="rounded-md bg-kartu p-4 text-sm text-teks/70">
          {hanyaBelum ? "Tidak ada tunggakan di bulan ini." : "Belum ada warga yang ditagih."}
        </p>
      )}

      {data && data.tagihan.length > 0 && (
        <>
          <div className="hidden overflow-x-auto rounded-xl bg-kartu shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-teks/10 text-teks/70">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Blok/No. Rumah</th>
                  <th className="px-4 py-3 font-medium">Nominal</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  {bolehUbah && <th className="px-4 py-3" />}
                </tr>
              </thead>
              <tbody>
                {data.tagihan.map((t) => (
                  <tr key={t.warga_id} className="border-b border-teks/5 last:border-0">
                    <td className="px-4 py-3 font-medium">{t.nama}</td>
                    <td className="px-4 py-3">{t.blok_rumah}</td>
                    <td className="px-4 py-3">
                      {rupiah(t.nominal)}
                      {t.nominal_khusus && <span className="ml-2 text-xs text-teks/60">(khusus)</span>}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBayar sudah={t.sudah_bayar} />
                    </td>
                    {bolehUbah && (
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => bukaUbah(t)} className="inline-flex items-center gap-1 text-aksen hover:underline">
                          <Pencil className="h-3.5 w-3.5" /> Nominal
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {data.tagihan.map((t) => (
              <div key={t.warga_id} className="rounded-xl bg-kartu p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{t.nama}</p>
                    <p className="text-sm text-teks/70">Blok/No. {t.blok_rumah}</p>
                  </div>
                  <StatusBayar sudah={t.sudah_bayar} />
                </div>
                <p className="mt-2 text-sm">
                  {rupiah(t.nominal)}
                  {t.nominal_khusus && <span className="ml-2 text-xs text-teks/60">(khusus)</span>}
                </p>
                {bolehUbah && (
                  <button onClick={() => bukaUbah(t)} className="mt-2 inline-flex items-center gap-1 text-sm text-aksen">
                    <Pencil className="h-3.5 w-3.5" /> Ubah nominal
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <Modal judul={`Nominal iuran: ${ubahDengan?.nama ?? ""}`} terbuka={ubahDengan !== null} onTutup={() => setUbahDengan(null)}>
        <div className="space-y-4">
          <p className="text-sm text-teks/70">
            Nominal untuk bulan {NAMA_BULAN[bulan - 1]} {tahun}. Standar: {data ? rupiah(data.nominal_standar) : "-"}.
          </p>
          <div className="space-y-1">
            <label htmlFor="nominal" className={GAYA_LABEL}>Nominal (Rp)</label>
            <input
              id="nominal"
              inputMode="numeric"
              value={nilaiNominal}
              onChange={(e) => setNilaiNominal(e.target.value)}
              className={GAYA_INPUT}
            />
          </div>
          {pesanForm && <p role="alert" className="text-sm text-red-700">{pesanForm}</p>}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => simpanNominal(false)} className={GAYA_TOMBOL_UTAMA}>Simpan</button>
            <button onClick={() => simpanNominal(true)} className={GAYA_TOMBOL_SEKUNDER}>Kembalikan ke standar</button>
          </div>
        </div>
      </Modal>
    </main>
  );
}

// Tanda status: belum bayar memakai warna mustard, sudah bayar memakai hijau
function StatusBayar({ sudah }: { sudah: boolean }) {
  return sudah ? (
    <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">Sudah bayar</span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">Belum bayar</span>
  );
}
