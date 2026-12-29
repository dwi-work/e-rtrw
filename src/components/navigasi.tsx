"use client";

// Sidebar kiri di layar lebar, dan menu geser di layar kecil (HP).
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Users, Wallet, FileText, Settings, History, Menu, X, LogOut } from "lucide-react";
import { DAFTAR_MENU, type ItemMenu } from "@/lib/menu";
import type { Peran } from "@/lib/auth";

const IKON: Record<ItemMenu["ikon"], React.ComponentType<{ className?: string }>> = {
  beranda: Home,
  warga: Users,
  iuran: Wallet,
  surat: FileText,
  riwayat: History,
  pengaturan: Settings,
};

// Isi menu yang sama dipakai di sidebar lebar dan menu geser
function DaftarLink({ peran, onPilih }: { peran: Peran; onPilih?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const menuTampil = DAFTAR_MENU.filter((m) => m.peranBoleh.includes(peran));

  async function keluar() {
    await fetch("/api/keluar", { method: "POST", headers: { "Content-Type": "application/json" } });
    router.push("/masuk");
    router.refresh();
  }

  return (
    <>
      <nav className="flex flex-col gap-1">
        {menuTampil.map((item) => {
          const Ikon = IKON[item.ikon];
          const aktif = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onPilih}
              aria-current={aktif ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                aktif ? "bg-aksen text-white" : "text-teks hover:bg-latar"
              }`}
            >
              <Ikon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={keluar}
        className="mt-auto flex items-center gap-3 rounded-md px-3 py-2 text-sm text-teks hover:bg-latar"
      >
        <LogOut className="h-4 w-4" />
        Keluar
      </button>
    </>
  );
}

export default function Navigasi({ peran, namaPeran }: { peran: Peran; namaPeran: string }) {
  const [terbuka, setTerbuka] = useState(false);

  return (
    <>
      {/* Sidebar untuk layar lebar (tablet dan laptop) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r border-teks/10 bg-kartu p-4 md:flex">
        <div>
          <p className="text-lg font-bold text-teks">Data RT/RW</p>
          <p className="text-xs text-teks/60">{namaPeran}</p>
        </div>
        <DaftarLink peran={peran} />
      </aside>

      {/* Bar atas untuk layar kecil (HP) */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-teks/10 bg-kartu px-4 py-3 md:hidden">
        <p className="font-bold text-teks">Data RT/RW</p>
        <button
          onClick={() => setTerbuka(true)}
          aria-label="Buka menu"
          className="rounded-md p-2 text-teks hover:bg-latar"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Menu geser untuk HP */}
      {terbuka && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setTerbuka(false)} />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col gap-6 bg-kartu p-4 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-bold text-teks">Data RT/RW</p>
                <p className="text-xs text-teks/60">{namaPeran}</p>
              </div>
              <button onClick={() => setTerbuka(false)} aria-label="Tutup menu" className="rounded-md p-2 hover:bg-latar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <DaftarLink peran={peran} onPilih={() => setTerbuka(false)} />
          </div>
        </div>
      )}
    </>
  );
}
