"use client";

// Halaman login. Setelah berhasil, pengguna dibawa ke beranda.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GAYA_INPUT, GAYA_LABEL, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

export default function HalamanMasuk() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    setSedangKirim(true);
    const respons = await fetch("/api/masuk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setSedangKirim(false);
    if (!respons.ok) {
      const data = await respons.json();
      setPesan(data.pesan ?? "Gagal masuk.");
      return;
    }
    const sukses = await respons.json();
    router.push(sukses.pengguna?.perlu_ganti_password ? "/ganti-password" : "/beranda");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <form onSubmit={kirim} className="w-full max-w-sm space-y-4 rounded-xl bg-kartu p-6 shadow-sm">
        <h1 className="text-xl font-bold text-teks">Masuk ke Data RT/RW</h1>

        <div className="space-y-1">
          <label htmlFor="username" className={GAYA_LABEL}>Username</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={GAYA_INPUT}
            autoComplete="username"
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className={GAYA_LABEL}>Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={GAYA_INPUT}
            autoComplete="current-password"
            required
          />
        </div>

        {pesan && <p role="alert" className="text-sm text-red-700">{pesan}</p>}

        <button
          type="submit"
          disabled={sedangKirim}
          className={`w-full `}
        >
          {sedangKirim ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </main>
  );
}
