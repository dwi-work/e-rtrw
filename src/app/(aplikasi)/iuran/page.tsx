"use client";

// Halaman Iuran: tagihan per bulan, status bayar, tunggakan, pencatatan pembayaran, dan nominal khusus.
import { useEffect, useState } from "react";
import { Pencil, Wallet } from "lucide-react";
import Modal from "@/components/modal";
import {
  GAYA_HALAMAN, GAYA_INPUT, GAYA_JUDUL, GAYA_KETERANGAN, GAYA_LABEL,
  GAYA_TOMBOL_SEKUNDER, GAYA_TOMBOL_UTAMA,
} from "@/lib/gaya";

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
const PERAN_UBAH_NOMINAL = ["admin", "ketua_rt"];
const PERAN_BAYAR = ["admin", "ketua_rt", "sekretaris", "bendahara"];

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
  const [notifikasi, setNotifikasi] = useState<string | null>(null);

  // Modal nominal khusus
  const [ubahDengan, setUbahDengan] = useState<Tagihan | null>(null);
  const [nilaiNominal, setNilaiNominal] = useState("");
  const [pesanNominal, setPesanNominal] = useState<string | null>(null);

  // Modal pembayaran
  const [bayarDengan, setBayarDengan] = useState<Tagihan | null>(null);
  const [bayarBulan, setBayarBulan] = useState(bulan);
  const [bayarTahun, setBayarTahun] = useState(tahun);
  const [bayarJumlah, setBayarJumlah] = useState(1);
  const [pesanBayar, setPesanBayar] = useState<string | null>(null);
  const [sedangBayar, setSedangBayar] = useState(false);

  const bolehUbahNominal = peran !== null && PERAN_UBAH_NOMINAL.includes(peran);
  const bolehBayar = peran !== null && PERAN_BAYAR.includes(peran);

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

  // ---- Nominal khusus ----
  function bukaUbahNominal(t: Tagihan) {
    setNotifikasi(null);
    setPesanNominal(null);
    setNilaiNominal(String(t.nominal));
    setUbahDengan(t);
  }

  async function simpanNominal(kembalikan: boolean) {
    if (!ubahDengan) return;
    setPesanNominal(null);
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
      setPesanNominal(d.pesan ?? "Gagal menyimpan.");
      return;
    }
    setUbahDengan(null);
    setNotifikasi(d.pesan);
    setVersi((v) => v + 1);
  }

  // ---- Pembayaran ----
  function bukaBayar(t: Tagihan) {
    setNotifikasi(null);
    setPesanBayar(null);
    setBayarBulan(bulan);
    setBayarTahun(tahun);
    setBayarJumlah(1);
    setBayarDengan(t);
  }

  async function simpanBayar() {
    if (!bayarDengan) return;
    setPesanBayar(null);
    setSedangBayar(true);
    const respons = await fetch("/api/iuran/pembayaran", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        warga_id: bayarDengan.warga_id,
        bulan_mulai: bayarBulan,
        tahun_mulai: bayarTahun,
        jumlah_bulan: bayarJumlah,
      }),
    });
    const d = await respons.json();
    setSedangBayar(false);
    if (!respons.ok) {
      setPesanBayar(d.pesan ?? "Gagal mencatat pembayaran.");
      return;
    }
    setBayarDengan(null);
    setNotifikasi(`${d.pesan} Total ${rupiah(d.total)} untuk ${bayarDengan.nama}.`);
    setVersi((v) => v + 1);
  }

  // Keterangan bulan terakhir yang dibayar, supaya pengguna tahu rentangnya
  const bulanAkhirBayar = (() => {
    let b = bayarBulan - 1 + bayarJumlah - 1;
    let t = bayarTahun + Math.floor(b / 12);
    b = (b % 12) + 1;
    return `${NAMA_BULAN[b - 1]} ${t}`;
  })();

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
            <p className={GAYA_KETERANGAN}>Total tagihan</p>
            <p className="text-2xl font-bold">{data.ringkasan.total}</p>
          </div>
          <div className="rounded-xl bg-kartu p-4 shadow-sm">
            <p className={GAYA_KETERANGAN}>Sudah bayar</p>
            <p className="text-2xl font-bold text-aksen">{data.ringkasan.sudah_bayar}</p>
          </div>
          <div className="rounded-xl bg-kartu p-4 shadow-sm">
            <p className={GAYA_KETERANGAN}>Belum bayar</p>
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
                  <th className="px-4 py-3" />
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
                    <td className="px-4 py-3"><StatusBayar sudah={t.sudah_bayar} tanggal={t.tanggal_bayar} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-4">
                        {bolehBayar && !t.sudah_bayar && (
                          <button onClick={() => bukaBayar(t)} className="inline-flex items-center gap-1 font-medium text-aksen hover:underline">
                            <Wallet className="h-3.5 w-3.5" /> Bayar
                          </button>
                        )}
                        {bolehUbahNominal && (
                          <button onClick={() => bukaUbahNominal(t)} className="inline-flex items-center gap-1 text-teks/70 hover:underline">
                            <Pencil className="h-3.5 w-3.5" /> Nominal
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
            {data.tagihan.map((t) => (
              <div key={t.warga_id} className="rounded-xl bg-kartu p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{t.nama}</p>
                    <p className={GAYA_KETERANGAN}>Blok/No. {t.blok_rumah}</p>
                  </div>
                  <StatusBayar sudah={t.sudah_bayar} tanggal={t.tanggal_bayar} />
                </div>
                <p className="mt-2 text-sm">
                  {rupiah(t.nominal)}
                  {t.nominal_khusus && <span className="ml-2 text-xs text-teks/60">(khusus)</span>}
                </p>
                <div className="mt-3 flex gap-4">
                  {bolehBayar && !t.sudah_bayar && (
                    <button onClick={() => bukaBayar(t)} className="inline-flex items-center gap-1 text-sm font-medium text-aksen">
                      <Wallet className="h-3.5 w-3.5" /> Bayar
                    </button>
                  )}
                  {bolehUbahNominal && (
                    <button onClick={() => bukaUbahNominal(t)} className="inline-flex items-center gap-1 text-sm text-teks/70">
                      <Pencil className="h-3.5 w-3.5" /> Nominal
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modal pembayaran */}
      <Modal judul={`Catat pembayaran: ${bayarDengan?.nama ?? ""}`} terbuka={bayarDengan !== null} onTutup={() => setBayarDengan(null)}>
        <div className="space-y-4">
          <p className={GAYA_KETERANGAN}>Pembayaran dicatat per bulan. Nominal dihitung otomatis sesuai tagihan tiap bulan.</p>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="bayar-bulan" className={GAYA_LABEL}>Mulai bulan</label>
              <select id="bayar-bulan" className={GAYA_INPUT} value={bayarBulan} onChange={(e) => setBayarBulan(Number(e.target.value))}>
                {NAMA_BULAN.map((nama, i) => (
                  <option key={nama} value={i + 1}>{nama}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="bayar-tahun" className={GAYA_LABEL}>Tahun</label>
              <input id="bayar-tahun" type="number" className={GAYA_INPUT} value={bayarTahun} onChange={(e) => setBayarTahun(Number(e.target.value))} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="bayar-jumlah" className={GAYA_LABEL}>Jumlah bulan</label>
              <input id="bayar-jumlah" type="number" min={1} max={12} className={GAYA_INPUT} value={bayarJumlah} onChange={(e) => setBayarJumlah(Number(e.target.value))} />
            </div>
          </div>

          <p className="text-sm">
            Membayar {bayarJumlah} bulan: {NAMA_BULAN[bayarBulan - 1]} {bayarTahun}
            {bayarJumlah > 1 && ` s.d. ${bulanAkhirBayar}`}.
          </p>

          {pesanBayar && <p role="alert" className="text-sm text-red-700">{pesanBayar}</p>}

          <div className="flex gap-2">
            <button onClick={simpanBayar} disabled={sedangBayar} className={GAYA_TOMBOL_UTAMA}>
              {sedangBayar ? "Menyimpan..." : "Catat pembayaran"}
            </button>
            <button onClick={() => setBayarDengan(null)} className={GAYA_TOMBOL_SEKUNDER}>Batal</button>
          </div>
        </div>
      </Modal>

      {/* Modal nominal khusus */}
      <Modal judul={`Nominal iuran: ${ubahDengan?.nama ?? ""}`} terbuka={ubahDengan !== null} onTutup={() => setUbahDengan(null)}>
        <div className="space-y-4">
          <p className={GAYA_KETERANGAN}>
            Nominal untuk bulan {NAMA_BULAN[bulan - 1]} {tahun}. Standar: {data ? rupiah(data.nominal_standar) : "-"}.
          </p>
          <div className="flex flex-col gap-1">
            <label htmlFor="nominal" className={GAYA_LABEL}>Nominal (Rp)</label>
            <input id="nominal" inputMode="numeric" className={GAYA_INPUT} value={nilaiNominal} onChange={(e) => setNilaiNominal(e.target.value)} />
          </div>
          {pesanNominal && <p role="alert" className="text-sm text-red-700">{pesanNominal}</p>}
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
function StatusBayar({ sudah, tanggal }: { sudah: boolean; tanggal: string | null }) {
  return sudah ? (
    <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800" title={tanggal ?? undefined}>
      Sudah bayar
    </span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">Belum bayar</span>
  );
}
