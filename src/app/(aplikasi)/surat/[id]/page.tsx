"use client";

// Tampilan surat siap cetak dengan kop dan logo, ukuran kertas A4.
// Sidebar dan tombol disembunyikan saat dicetak (lihat navigasi.tsx dan globals.css).
import { useEffect, useState } from "react";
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

type Kop = { baris: string[]; logo: string | null };

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function tanggalIndonesia(iso: string) {
  const [t, b, h] = iso.split("-").map(Number);
  return `${h} ${NAMA_BULAN[b - 1]} ${t}`;
}

export default function HalamanCetakSurat() {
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

  const adaKop = kop.baris.some((b) => b.trim() !== "");

  return (
    <main className="p-4 md:p-6 print:p-0">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href="/surat" className="inline-flex items-center gap-1 text-sm text-teks/70 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke daftar surat
        </Link>
        <button onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-md bg-aksen px-4 text-sm font-medium text-white">
          <Printer className="h-4 w-4" /> Cetak (A4)
        </button>
      </div>

      {/* Kertas A4: lebar 210 mm, tinggi minimal 297 mm */}
      <article className="mx-auto min-h-[297mm] w-full max-w-[210mm] bg-white px-[22mm] py-[20mm] text-[12pt] leading-relaxed text-black shadow-md print:m-0 print:min-h-0 print:max-w-none print:shadow-none print:px-0 print:py-0">
        {/* Kop surat */}
        {(kop.logo || adaKop) && (
          <header className="flex items-center gap-4 border-b-[3px] border-black pb-3">
            {kop.logo && <img src={kop.logo} alt="Logo" className="h-24 w-auto shrink-0 object-contain" />}
            <div className={`flex-1 text-center ${kop.logo ? "" : "w-full"}`}>
              {kop.baris.filter((b) => b.trim() !== "").map((baris, i) => (
                <p
                  key={i}
                  className={
                    i === 0 ? "text-[11pt] font-bold uppercase" : i === 1 ? "text-[11pt] font-bold uppercase" : i === 2 ? "text-[15pt] font-bold uppercase" : "text-[9pt]"
                  }
                >
                  {baris}
                </p>
              ))}
            </div>
          </header>
        )}
        {!adaKop && (
          <header className="border-b-2 border-black pb-3 text-center">
            <p className="text-lg font-bold uppercase tracking-wide">Pengurus RT/RW</p>
          </header>
        )}

        <h1 className="mt-8 text-center text-[13pt] font-bold uppercase underline">{surat.nama_jenis}</h1>
        <p className="text-center">Nomor: {surat.nomor_surat}</p>

        <p className="mt-8">Yang bertanda tangan di bawah ini, pengurus lingkungan RT/RW, menerangkan bahwa:</p>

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

        <div className="mt-14 flex justify-end">
          <div className="text-center">
            <p>Dibuat pada {tanggalIndonesia(surat.tanggal_dibuat)}</p>
            <p className="mt-20 font-semibold underline">{surat.penanda_tangan}</p>
          </div>
        </div>
      </article>
    </main>
  );
}
