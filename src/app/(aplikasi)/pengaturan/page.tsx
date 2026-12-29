// Halaman kerangka pengaturan. Hanya admin dan ketua RT yang boleh membukanya.
import { Suspense } from "react";
import { connection } from "next/server";
import { penggunaSaatIni } from "@/lib/auth";

export default function Pengaturan() {
  return (
    <Suspense fallback={<p className="p-6 text-teks/70">Memuat...</p>}>
      <KontenPengaturan />
    </Suspense>
  );
}

async function KontenPengaturan() {
  await connection();
  const pengguna = await penggunaSaatIni();
  const boleh = pengguna && (pengguna.peran === "admin" || pengguna.peran === "ketua_rt");

  return (
    <main className="space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold text-teks">Pengaturan</h1>
      {boleh ? (
        <p className="mt-2 text-teks/70">Halaman ini akan diisi di Tahap 10.</p>
      ) : (
        <p role="alert" className="mt-2 text-red-700">Peran Anda tidak boleh membuka halaman ini.</p>
      )}
    </main>
  );
}
