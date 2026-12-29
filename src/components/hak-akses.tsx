"use client";

// Matriks hak akses per peran (admin). Satu tabel untuk semua grup, dengan lebar kolom tetap
// supaya setiap checklist sejajar.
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

  const grupList = [...new Set(data.izin.filter((i) => i.bisaDiatur).map((i) => i.grup))];
  const kolomPeran = data.peran;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-semibold">Hak akses peran</h2>
        <p className={GAYA_KETERANGAN}>Atur apa saja yang boleh dilakukan tiap peran. Developer selalu memiliki semua izin.</p>
      </div>

      <div className="overflow-x-auto rounded-xl bg-kartu shadow-sm">
        <table className="w-full table-fixed text-sm">
          <colgroup>
            <col className="w-[40%]" />
            <col className="w-[15%]" />
            {kolomPeran.map((p) => <col key={p} className="w-[15%]" />)}
          </colgroup>
          <thead className="border-b border-teks/10 text-teks/70">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Izin</th>
              <th className="px-2 py-3 text-center font-medium">Developer</th>
              {kolomPeran.map((p) => (
                <th key={p} className="px-2 py-3 text-center font-medium">{NAMA_KOLOM[p] ?? p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grupList.map((grup) => (
              <FragmenGrup key={grup} grup={grup}>
                {data.izin.filter((i) => i.bisaDiatur && i.grup === grup).map((i) => (
                  <tr key={i.kunci} className="border-b border-teks/5 last:border-0">
                    <td className="px-4 py-3">{i.nama}</td>
                    <td className="px-2 py-3 text-center">
                      <KotakCentang checked disabled label={`Developer: ${i.nama}`} />
                    </td>
                    {kolomPeran.map((p) => (
                      <td key={p} className="px-2 py-3 text-center">
                        <KotakCentang
                          checked={matriks[p]?.has(i.kunci) ?? false}
                          onChange={() => centang(p, i.kunci)}
                          label={`${NAMA_KOLOM[p] ?? p}: ${i.nama}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </FragmenGrup>
            ))}
          </tbody>
        </table>
      </div>

      {pesan && <p role="status" className="text-sm text-green-800">{pesan}</p>}
      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      <button onClick={simpan} disabled={sedangKirim} className={GAYA_TOMBOL_UTAMA}>
        {sedangKirim ? "Menyimpan..." : "Simpan hak akses"}
      </button>
    </div>
  );
}

// Baris judul grup di dalam tabel yang sama
function FragmenGrup({ grup, children }: { grup: string; children: React.ReactNode }) {
  return (
    <>
      <tr className="bg-latar">
        <td colSpan={6} className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-teks/70">{grup}</td>
      </tr>
      {children}
    </>
  );
}

// Kotak centang yang ukurannya sama di semua kolom
function KotakCentang({ checked, disabled, onChange, label }: { checked: boolean; disabled?: boolean; onChange?: () => void; label: string }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      aria-label={label}
      className="mx-auto block h-4 w-4 accent-aksen disabled:opacity-60"
    />
  );
}
