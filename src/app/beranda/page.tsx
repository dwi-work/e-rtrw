// Beranda. Hanya bisa dibuka setelah login (kalau belum, dibawa ke halaman masuk).
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { passwordAwalMasihDipakai, penggunaSaatIni } from "@/lib/auth";
import TombolKeluar from "./tombol-keluar";

// Halaman dibungkus Suspense karena isinya membaca cookie login (data per permintaan).
export default function Beranda() {
  return (
    <Suspense fallback={<p className="p-6 text-teks/70">Memuat...</p>}>
      <KontenBeranda />
    </Suspense>
  );
}

// Bagian ini dihitung setiap ada permintaan, bukan saat aplikasi dibuat
async function KontenBeranda() {
  await connection();

  const pengguna = await penggunaSaatIni();
  if (!pengguna) redirect("/masuk");

  const peringatanPasswordAwal = passwordAwalMasihDipakai(pengguna.id);

  return (
    <main className="flex-1 space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-teks">Beranda</h1>
        <TombolKeluar />
      </div>

      {peringatanPasswordAwal && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          Password akun admin masih memakai password awal. Ganti segera setelah pengecekan selesai.
        </div>
      )}

      <p className="text-teks/80">
        Masuk sebagai <strong>{pengguna.nama}</strong> ({pengguna.peran}).
      </p>
    </main>
  );
}
