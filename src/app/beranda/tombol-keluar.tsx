"use client";

// Tombol keluar: menghapus sesi lalu kembali ke halaman masuk
import { useRouter } from "next/navigation";

export default function TombolKeluar() {
  const router = useRouter();

  async function keluar() {
    await fetch("/api/keluar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    router.push("/masuk");
    router.refresh();
  }

  return (
    <button onClick={keluar} className="rounded-md border border-teks/20 px-4 py-2 text-sm">
      Keluar
    </button>
  );
}
