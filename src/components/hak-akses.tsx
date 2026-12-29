"use client";

// Matriks hak akses per peran (admin). Gaya seperti tabel "Role permissions".
import { useEffect, useState } from "react";
import { GAYA_KETERANGAN, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Izin = { kunci: string; grup: string; nama: string; bisaDiatur: boolean };
type Data = { izin: Izin[]; peran: string[]; matriks: Record<string, string[]> };

const NAMA_KOLOM: Record<string, string> = { ketua_rt: "Ketua RT", sekretaris: "Sekretaris", bendahara: "Bendahara" };

export default function HakAkses() {
  const [data, setData] = useState<Data | null>(null);
  const [matriks, setMatriks] = useState<Record<string, Set<string>>>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  useEffect(() => {
    fetch("/api/hak-akses").then(async (r) => {
      const d: Data & { pesan?: string } = await r.json();
      if (!r.ok) return setPesanError(d.pesan ?? "Gagal memuat hak akses.");
      setData(d);
      setMatriks(Object.fromEntries(Object.entries(d.matriks).map(([p, list]) => [p, new Set(list)])));
    });
  }, []);

  function centang(peran: string, kunci: string) {
    setMatriks((m) => {
      const baru = new Set(m[peran]);
      if (baru.has(kunci)) baru.delete(kunci);
      else baru.add(kunci);
      return { ...m, [peran]: baru };
    });
  }

  async function simpan() {
    if (!data) return;
    setPesan(null);
    setPesanError(null);
    setSedangKirim(true);
    for (const peran of data.peran) {
      const respons = await fetch("/api/hak-akses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ peran, izin: [...(matriks[peran] ?? [])] }),
      });
      const d = await respons.json();
      if (!respons.ok) {
        setSedangKirim(false);
        return setPesanError(d.pesan ?? "Gagal menyimpan hak akses.");
      }
    }
    setSedangKirim(false);
    setPesan("Hak akses berhasil disimpan.");
  }

  if (pesanError && !data) return <p role="alert" className="text-sm text-red-700">{pesanError}</p>;
  if (!data) return <p className="text-sm text-teks/70">Memuat...</p>;

  // Kelompokkan izin per grup, tanpa izin yang hanya untuk admin
  const grupList = [...new Set(data.izin.filter((i) => i.bisaDiatur).map((i) => i.grup))];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-semibold">Hak akses peran</h2>
        <p className={GAYA_KETERANGAN}>Atur apa saja yang boleh dilakukan tiap peran. Admin (Ketua RW) selalu memiliki semua izin.</p>
      </div>

      {grupList.map((grup) => (
        <div key={grup} className="overflow-x-auto rounded-xl border border-teks/10 bg-kartu">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-teks/10">
              <tr>
                <th className="px-4 py-3 font-semibold">{grup}</th>
                <th className="px-4 py-3 text-center font-medium">Admin</th>
                {data.peran.map((p) => (
                  <th key={p} className="px-4 py-3 text-center font-medium">{NAMA_KOLOM[p] ?? p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.izin.filter((i) => i.bisaDiatur && i.grup === grup).map((i) => (
                <tr key={i.kunci} className="border-b border-teks/5 last:border-0">
                  <td className="px-4 py-3">{i.nama}</td>
                  <td className="px-4 py-3 text-center">
                    <input type="checkbox" checked disabled aria-label={`Admin: ${i.nama}`} className="h-4 w-4 accent-aksen" />
                  </td>
                  {data.peran.map((p) => (
                    <td key={p} className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={matriks[p]?.has(i.kunci) ?? false}
                        onChange={() => centang(p, i.kunci)}
                        aria-label={`${NAMA_KOLOM[p] ?? p}: ${i.nama}`}
                        className="h-4 w-4 accent-aksen"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {pesan && <p role="status" className="text-sm text-green-800">{pesan}</p>}
      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      <button onClick={simpan} disabled={sedangKirim} className={GAYA_TOMBOL_UTAMA}>
        {sedangKirim ? "Menyimpan..." : "Simpan hak akses"}
      </button>
    </div>
  );
}
