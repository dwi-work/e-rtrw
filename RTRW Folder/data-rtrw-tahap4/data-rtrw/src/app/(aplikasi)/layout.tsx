// Kerangka untuk semua halaman setelah login: sidebar di kiri, isi di kanan.
// Kalau belum login, pengguna dialihkan ke halaman masuk.
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { penggunaSaatIni } from "@/lib/auth";
import { NAMA_PERAN } from "@/lib/menu";
import Navigasi from "@/components/navigasi";

export default function LayoutAplikasi({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-teks/70">Memuat...</p>}>
      <KerangkaAplikasi>{children}</KerangkaAplikasi>
    </Suspense>
  );
}

async function KerangkaAplikasi({ children }: { children: React.ReactNode }) {
  await connection();
  const pengguna = await penggunaSaatIni();
  if (!pengguna) redirect("/masuk");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Navigasi peran={pengguna.peran} namaPeran={NAMA_PERAN[pengguna.peran]} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
