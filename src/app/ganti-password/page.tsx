"use client";

// Halaman ganti password: wajib saat pertama masuk atau setelah reset oleh admin.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GAYA_HALAMAN, GAYA_INPUT, GAYA_JUDUL, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

export default function HalamanGantiPassword() {
  const router = useRouter();
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    if (baru !== ulang) return setPesan("Password baru dan ulangannya tidak sama.");
    setSedangKirim(true);
    const respons = await fetch("/api/saya/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password_lama: lama, password_baru: baru }),
    });
    const d = await respons.json();
    setSedangKirim(false);
    if (!respons.ok) return setPesan(d.pesan ?? "Gagal mengganti password.");
    router.push("/beranda");
    router.refresh();
  }

  return (
    <main className={`${GAYA_HALAMAN} flex min-h-screen items-center justify-center`}>
      <form onSubmit={simpan} className="w-full max-w-sm space-y-4 rounded-xl bg-kartu p-6 shadow-sm">
        <div>
          <h1 className={GAYA_JUDUL}>Ganti password</h1>
          <p className={GAYA_KETERANGAN}>Demi keamanan, ganti password sementara Anda dengan password baru (minimal 8 karakter).</p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="lama" className={GAYA_LABEL}>Password lama (atau sementara)</label>
          <input id="lama" type="password" className={GAYA_INPUT} value={lama} onChange={(e) => setLama(e.target.value)} required autoComplete="current-password" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="baru" className={GAYA_LABEL}>Password baru</label>
          <input id="baru" type="password" className={GAYA_INPUT} value={baru} onChange={(e) => setBaru(e.target.value)} required minLength={8} autoComplete="new-password" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="ulang" className={GAYA_LABEL}>Ulangi password baru</label>
          <input id="ulang" type="password" className={GAYA_INPUT} value={ulang} onChange={(e) => setUlang(e.target.value)} required minLength={8} autoComplete="new-password" />
        </div>

        {pesan && <p role="alert" className="text-sm text-red-700">{pesan}</p>}

        <button type="submit" disabled={sedangKirim} className={`w-full ${GAYA_TOMBOL_UTAMA}`}>
          {sedangKirim ? "Menyimpan..." : "Ganti password"}
        </button>
      </form>
    </main>
  );
}
