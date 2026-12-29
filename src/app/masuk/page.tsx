"use client";

// Halaman login. Setelah berhasil, pengguna dibawa ke beranda.
import { useState } from "react";
import { useRouter } from "next/navigation";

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
    router.push("/beranda");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <form onSubmit={kirim} className="w-full max-w-sm space-y-4 rounded-xl bg-kartu p-6 shadow-sm">
        <h1 className="text-xl font-bold text-teks">Masuk ke Data RT/RW</h1>

        <div className="space-y-1">
          <label htmlFor="username" className="text-sm font-medium">Username</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-md border border-teks/20 px-3 py-2"
            autoComplete="username"
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-teks/20 px-3 py-2"
            autoComplete="current-password"
            required
          />
        </div>

        {pesan && <p role="alert" className="text-sm text-red-700">{pesan}</p>}

        <button
          type="submit"
          disabled={sedangKirim}
          className="w-full rounded-md bg-aksen px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {sedangKirim ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </main>
  );
}
