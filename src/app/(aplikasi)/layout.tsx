// Kerangka halaman setelah login: sidebar di kiri, isi di kanan.
// Belum login: dialihkan ke halaman masuk. Wajib ganti password: dialihkan ke halaman ganti password.
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { penggunaSaatIni } from "@/lib/auth";
import { izinUntukPeran } from "@/lib/izin";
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
  if (pengguna.perlu_ganti_password) redirect("/ganti-password");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Navigasi izin={izinUntukPeran(pengguna.peran)} namaPeran={NAMA_PERAN[pengguna.peran] ?? pengguna.peran} />
      <div className="min-w-0 flex-1 print:m-0 print:p-0">{children}</div>
    </div>
  );
}
