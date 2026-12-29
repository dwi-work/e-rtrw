"use client";

// Jendela modal sederhana: muncul di atas halaman, bisa ditutup dengan Esc atau klik di luar.
import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({
  judul,
  terbuka,
  onTutup,
  children,
}: {
  judul: string;
  terbuka: boolean;
  onTutup: () => void;
  children: React.ReactNode;
}) {
  // Tutup dengan tombol Esc, dan kunci scroll halaman di belakang saat modal terbuka
  useEffect(() => {
    if (!terbuka) return;
    const tanganiEsc = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    document.addEventListener("keydown", tanganiEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tanganiEsc);
      document.body.style.overflow = "";
    };
  }, [terbuka, onTutup]);

  if (!terbuka) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={judul}>
      {/* Area di luar modal: klik untuk menutup */}
      <div className="absolute inset-0" onClick={onTutup} aria-hidden="true" />

      <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-kartu shadow-xl md:max-w-2xl md:rounded-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-teks/10 bg-kartu px-4 py-3 md:px-6">
          <h2 className="font-semibold">{judul}</h2>
          <button onClick={onTutup} aria-label="Tutup" className="rounded-md p-1 hover:bg-latar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
