"use client";

// Halaman cetak surat (di luar kerangka aplikasi). Ukuran kertas A4 diatur di globals.css.
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";

type Surat = {
  nomor_surat: string;
  nama_jenis: string;
  keterangan: string;
  tanggal_dibuat: string;
  penanda_tangan: string;
  nama: string;
  blok_rumah: string;
  nik: string | null;
  nomor_kk: string;
};

type Kop = {
  baris: string[];
  logo: string | null;
  kota: string;
  jenis_lingkungan: "RT" | "RW";
  nama_ketua_rt: string;
  nama_ketua_rw: string;
};

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function tanggalIndonesia(iso: string) {
  const [t, b, h] = iso.split("-").map(Number);
  return `${h} ${NAMA_BULAN[b - 1]} ${t}`;
}

// Pembungkus dengan Suspense, karena membaca id dari URL
export default function HalamanCetak() {
  return (
    <Suspense fallback={<main className="p-6 text-teks/70">Memuat surat...</main>}>
      <KontenCetak />
    </Suspense>
  );
}

function KontenCetak() {
  const { id } = useParams<{ id: string }>();
  const [surat, setSurat] = useState<Surat | null>(null);
  const [kop, setKop] = useState<Kop | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch(`/api/surat/${id}`).then((r) => r.json()), fetch("/api/kop").then((r) => r.json())])
      .then(([s, k]) => {
        if (s.pesan) throw new Error(s.pesan);
        setSurat(s);
        setKop(k);
      })
      .catch((err) => setPesanError(err.message));
  }, [id]);

  if (pesanError) return <main className="p-6"><p role="alert" className="text-red-700">{pesanError}</p></main>;
  if (!surat || !kop) return <main className="p-6 text-teks/70">Memuat surat...</main>;

  // Penanda tangan: ketua RW untuk surat yang memakai "Ketua RW", selain itu ketua RT
  const memakaiRw = surat.penanda_tangan.toUpperCase().includes("RW");
  const namaPenanda = memakaiRw ? kop.nama_ketua_rw : kop.nama_ketua_rt;
  const barisKop = kop.baris.filter((b) => b.trim() !== "");
  const tanggalTeks = `${kop.kota ? `${kop.kota}, ` : ""}${tanggalIndonesia(surat.tanggal_dibuat)}`;

  return (
    <main className="min-h-screen bg-latar p-4 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] items-center justify-between print:hidden">
        <Link href="/surat" className="inline-flex items-center gap-1 text-sm text-teks/70 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke daftar surat
        </Link>
        <button onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-md bg-aksen px-4 text-sm font-medium text-white">
          <Printer className="h-4 w-4" /> Cetak (A4)
        </button>
      </div>

      {/* Kertas A4: lebar 210 mm */}
      <article className="mx-auto w-full max-w-[210mm] bg-white px-[22mm] py-[20mm] text-[12pt] leading-relaxed text-black print:m-0 print:max-w-none print:p-0 print:shadow-none">
        {(kop.logo || barisKop.length > 0) && (
          // Tiga kolom sama lebar: logo di kiri, teks kop tepat di tengah, kolom kanan kosong
          <header className="grid grid-cols-[6rem_1fr_6rem] items-center border-b-[3px] border-black pb-3">
            <div>{kop.logo && <img src={kop.logo} alt="Logo" className="h-24 w-24 object-contain" />}</div>
            <div className="text-center">
              {barisKop.map((baris, i) => (
                <p
                  key={i}
                  className={
                    i <= 1 ? "text-[11pt] font-bold uppercase leading-snug" : i === 2 ? "text-[15pt] font-bold uppercase leading-snug" : "text-[9pt] leading-snug"
                  }
                >
                  {baris}
                </p>
              ))}
            </div>
            <div />
          </header>
        )}

        <h1 className="mt-8 text-center text-[13pt] font-bold uppercase underline">{surat.nama_jenis}</h1>
        <p className="text-center">Nomor: {surat.nomor_surat}</p>

        <p className="mt-8">
          Yang bertanda tangan di bawah ini, pengurus lingkungan {kop.jenis_lingkungan}, menerangkan bahwa:
        </p>

        <table className="mt-4 w-full">
          <tbody>
            <tr><td className="w-44 py-1 align-top">Nama</td><td className="w-4 align-top">:</td><td className="font-semibold">{surat.nama}</td></tr>
            <tr><td className="py-1 align-top">NIK</td><td className="align-top">:</td><td>{surat.nik ?? "-"}</td></tr>
            <tr><td className="py-1 align-top">Nomor KK</td><td className="align-top">:</td><td>{surat.nomor_kk}</td></tr>
            <tr><td className="py-1 align-top">Alamat</td><td className="align-top">:</td><td>Blok/No. {surat.blok_rumah}</td></tr>
          </tbody>
        </table>

        <p className="mt-4 text-justify">
          Surat keterangan ini dibuat {surat.keterangan}. Demikian surat ini dibuat untuk dipergunakan sebagaimana mestinya.
        </p>

        {/* Blok tanda tangan: tanggal dan jabatan rata kanan, nama di bawahnya */}
        <div className="mt-14 flex justify-end">
          <div className="w-64 text-center">
            <p>{tanggalTeks}</p>
            <p className="mt-1">{surat.penanda_tangan}</p>
            <p className="mt-20 font-semibold underline">{namaPenanda || "\u00a0"}</p>
          </div>
        </div>
      </article>
    </main>
  );
}
