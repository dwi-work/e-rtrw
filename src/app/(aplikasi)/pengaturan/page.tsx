"use client";

// Halaman Pengaturan: Kop dan Surat (sesuai izin pengaturan), serta Pengguna dan Hak Akses (hanya admin).
import { useEffect, useState } from "react";
import { GAYA_HALAMAN, GAYA_INPUT, GAYA_JUDUL, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";
import KopSurat from "@/components/kop-surat";
import PenggunaManajemen from "@/components/pengguna-manajemen";
import HakAkses from "@/components/hak-akses";
import BackupPanel from "@/components/backup-panel";

type Pengaturan = { jenis_surat: string; nama: string; penanda_tangan: string; format_nomor: string };
type Tab = "kop" | "surat" | "pengguna" | "hak" | "backup";

// Pratinjau di browser, memakai contoh yang sama dengan server
const pratinjau = (format: string) =>
  format.replaceAll("{urut}", "001").replaceAll("{bulan_romawi}", "XII").replaceAll("{tahun}", "2026");

export default function HalamanPengaturan() {
  const [izin, setIzin] = useState<string[] | null>(null);
  const [tabAktif, setTabAktif] = useState<Tab>("kop");
  const [daftar, setDaftar] = useState<Pengaturan[]>([]);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [notifikasi, setNotifikasi] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/saya").then((r) => r.json()).then((d) => setIzin(d.izin ?? []));
  }, []);

  const bolehLihat = izin?.includes("pengaturan.lihat") ?? false;
  const adminSaja = izin?.includes("pengguna.kelola") ?? false;

  const daftarTab: { id: Tab; label: string }[] = [
    ...(bolehLihat ? [{ id: "kop" as Tab, label: "Kop" }, { id: "surat" as Tab, label: "Surat" }] : []),
    ...(adminSaja ? [{ id: "pengguna" as Tab, label: "Pengguna" }, { id: "hak" as Tab, label: "Hak Akses" }] : []),
    ...(izin?.includes("backup.unduh") ? [{ id: "backup" as Tab, label: "Backup" }] : []),
  ];

  // Tab yang aktif harus termasuk yang boleh dilihat
  const tabTampil = daftarTab.find((t) => t.id === tabAktif)?.id ?? daftarTab[0]?.id;
  const bisaUbahSurat = izin?.includes("pengaturan.ubah") ?? false;

  function muatUlang() {
    fetch("/api/pengaturan")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.pesan ?? "Gagal memuat pengaturan.");
        setDaftar(d.pengaturan);
      })
      .catch((err) => setPesanError(err.message));
  }

  useEffect(() => {
    if (bolehLihat && tabTampil === "surat") muatUlang();
  }, [bolehLihat, tabTampil]);

  if (izin === null) return <main className={GAYA_HALAMAN}><p className="text-teks/70">Memuat...</p></main>;

  if (daftarTab.length === 0) {
    return (
      <main className={GAYA_HALAMAN}>
        <h1 className={GAYA_JUDUL}>Pengaturan</h1>
        <p role="alert" className="text-red-700">Peran Anda tidak boleh membuka halaman ini.</p>
      </main>
    );
  }

  return (
    <main className={GAYA_HALAMAN}>
      <h1 className={GAYA_JUDUL}>Pengaturan</h1>

      <div role="tablist" aria-label="Bagian pengaturan" className="flex flex-wrap gap-1 border-b border-teks/10">
        {daftarTab.map((t) => {
          const aktif = tabTampil === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={aktif}
              aria-controls={`panel-${t.id}`}
              id={`tab-${t.id}`}
              onClick={() => { setTabAktif(t.id); setNotifikasi(null); }}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                aktif ? "border-aksen text-aksen" : "border-transparent text-teks/60 hover:text-teks"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tabTampil === "kop" && (
        <section role="tabpanel" id="panel-kop" aria-labelledby="tab-kop">
          <KopSurat />
        </section>
      )}

      {tabTampil === "surat" && (
        <section role="tabpanel" id="panel-surat" aria-labelledby="tab-surat" className="space-y-4">
          <div>
            <h2 className="font-semibold">Penanda tangan dan format nomor</h2>
            <p className={GAYA_KETERANGAN}>
              Atur penanda tangan dan format nomor tiap jenis surat. Format wajib memakai {"{urut}"} supaya nomor selalu berbeda.
            </p>
          </div>

          {notifikasi && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{notifikasi}</p>}
          {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

          <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-3 px-4 text-xs font-medium uppercase tracking-wide text-teks/60 md:grid">
            <span>Jenis surat</span>
            <span>Penanda tangan</span>
            <span>Format nomor</span>
            <span>Contoh</span>
            <span />
          </div>

          <div className="divide-y divide-teks/10 overflow-hidden rounded-xl bg-kartu shadow-sm">
            {daftar.map((p) => (
              <BarisPengaturan
                key={p.jenis_surat}
                awal={p}
                bisaUbah={bisaUbahSurat}
                onSimpan={(pesan) => {
                  setNotifikasi(`${p.nama}: ${pesan}`);
                  muatUlang();
                }}
              />
            ))}
          </div>
        </section>
      )}

      {tabTampil === "pengguna" && (
        <section role="tabpanel" id="panel-pengguna" aria-labelledby="tab-pengguna">
          <PenggunaManajemen />
        </section>
      )}

      {tabTampil === "hak" && (
        <section role="tabpanel" id="panel-hak" aria-labelledby="tab-hak">
          <HakAkses />
        </section>
      )}

      {tabTampil === "backup" && (
        <section role="tabpanel" id="panel-backup" aria-labelledby="tab-backup">
          <BackupPanel />
        </section>
      )}
    </main>
  );
}

function BarisPengaturan({ awal, bisaUbah, onSimpan }: { awal: Pengaturan; bisaUbah: boolean; onSimpan: (pesan: string) => void }) {
  const [penanda, setPenanda] = useState(awal.penanda_tangan);
  const [format, setFormat] = useState(awal.format_nomor);
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    setSedangKirim(true);
    const respons = await fetch("/api/pengaturan", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jenis_surat: awal.jenis_surat, penanda_tangan: penanda, format_nomor: format }),
    });
    const d = await respons.json();
    setSedangKirim(false);
    if (!respons.ok) {
      setPesan(d.pesan ?? "Gagal menyimpan.");
      return;
    }
    onSimpan(d.pesan);
  }

  const id = awal.jenis_surat;

  return (
    <form onSubmit={simpan} className="grid gap-3 p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center">
      <div>
        <p className="text-sm font-medium">{awal.nama}</p>
        {pesan && <p role="alert" className="mt-1 text-xs text-red-700">{pesan}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`penanda-${id}`} className={`${GAYA_LABEL} md:sr-only`}>Penanda tangan</label>
        <input id={`penanda-${id}`} className={GAYA_INPUT} value={penanda} onChange={(e) => setPenanda(e.target.value)} maxLength={50} disabled={!bisaUbah} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`format-${id}`} className={`${GAYA_LABEL} md:sr-only`}>Format nomor</label>
        <input id={`format-${id}`} className={GAYA_INPUT} value={format} onChange={(e) => setFormat(e.target.value)} maxLength={80} disabled={!bisaUbah} />
      </div>

      <p className="text-sm text-teks/70">
        <span className="text-xs text-teks/50 md:hidden">Contoh: </span>
        <span className="font-medium text-teks">{pratinjau(format)}</span>
      </p>

      {bisaUbah && (
        <button type="submit" disabled={sedangKirim} className={GAYA_TOMBOL_UTAMA}>
          {sedangKirim ? "..." : "Simpan"}
        </button>
      )}
    </form>
  );
}
