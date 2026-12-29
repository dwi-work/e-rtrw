// Beranda: ringkasan singkat. Kartu dan grafik dikerjakan di Tahap 9.
import { Suspense } from "react";
import { connection } from "next/server";
import { passwordAwalMasihDipakai, penggunaSaatIni } from "@/lib/auth";

export default function Beranda() {
  return (
    <Suspense fallback={<p className="p-6 text-teks/70">Memuat...</p>}>
      <KontenBeranda />
    </Suspense>
  );
}

async function KontenBeranda() {
  await connection();
  const pengguna = await penggunaSaatIni();
  if (!pengguna) return null;
  const peringatanPasswordAwal = passwordAwalMasihDipakai(pengguna.id);

  return (
    <main className="space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold text-teks">Beranda</h1>

      {peringatanPasswordAwal && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          Password akun admin masih memakai password awal. Ganti segera setelah pengecekan selesai.
        </div>
      )}

      <p className="text-teks/80">
        Masuk sebagai <strong>{pengguna.nama}</strong>.
      </p>
    </main>
  );
}
