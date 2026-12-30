"use client";

// Bagian yang bisa dibuka dan ditutup dengan mengklik judulnya (accordion).
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function Akordeon({
  judul,
  terbukaAwal = false,
  children,
}: {
  judul: string;
  terbukaAwal?: boolean;
  children: React.ReactNode;
}) {
  const [terbuka, setTerbuka] = useState(terbukaAwal);

  return (
    <div className="rounded-lg border border-teks/10">
      <button
        type="button"
        aria-expanded={terbuka}
        onClick={() => setTerbuka((t) => !t)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold hover:bg-latar"
      >
        {judul}
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${terbuka ? "rotate-180" : ""}`} />
      </button>
      {terbuka && <div className="border-t border-teks/10 p-4">{children}</div>}
    </div>
  );
}
