"use client";

// Sidebar kiri di layar lebar (bisa diciutkan jadi ikon saja), dan bar atas + menu geser di HP.
// Bar atas di HP menciut saat digulir ke bawah dan muncul lagi saat digulir ke atas.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Users, Wallet, FileText, Settings, History, Menu, X, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { DAFTAR_MENU, type ItemMenu } from "@/lib/menu";
import { useScrollArah } from "@/hooks/use-scroll-arah";

const KUNCI_SIMPAN = "sidebar-ciut";

const IKON: Record<ItemMenu["ikon"], React.ComponentType<{ className?: string }>> = {
  beranda: Home,
  warga: Users,
  iuran: Wallet,
  surat: FileText,
  riwayat: History,
  pengaturan: Settings,
};

// Isi menu yang sama dipakai di sidebar lebar dan menu geser
function DaftarLink({ izin, ciut = false, onPilih }: { izin: string[]; ciut?: boolean; onPilih?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const menuTampil = DAFTAR_MENU.filter((m) => m.izin === null || izin.includes(m.izin));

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
              title={ciut ? item.label : undefined}
              aria-label={item.label}
              aria-current={aktif ? "page" : undefined}
              className={`flex items-center rounded-md py-2 text-sm font-medium transition-colors ${
                ciut ? "justify-center px-0" : "gap-3 px-3"
              } ${aktif ? "bg-aksen text-white" : "text-teks hover:bg-latar"}`}
            >
              <Ikon className="h-4 w-4 shrink-0" />
              {!ciut && item.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={keluar}
        title={ciut ? "Keluar" : undefined}
        aria-label="Keluar"
        className={`mt-auto flex items-center rounded-md py-2 text-sm text-teks hover:bg-latar ${
          ciut ? "justify-center px-0" : "gap-3 px-3"
        }`}
      >
        <LogOut className="h-4 w-4 shrink-0" />
        {!ciut && "Keluar"}
      </button>
    </>
  );
}

export default function Navigasi({ izin, namaPeran }: { izin: string[]; namaPeran: string }) {
  const [terbuka, setTerbuka] = useState(false);
  const [ciut, setCiut] = useState(false);
  const { arah, digulir } = useScrollArah();

  // Ingat pilihan collapse di browser ini
  useEffect(() => {
    setCiut(localStorage.getItem(KUNCI_SIMPAN) === "1");
  }, []);

  function gantiCiut() {
    setCiut((c) => {
      localStorage.setItem(KUNCI_SIMPAN, c ? "0" : "1");
      return !c;
    });
  }

  const kelasHeader = [
    "sticky top-0 z-30 flex items-center justify-between border-b border-teks/10 bg-kartu px-4 transition-all duration-300 md:hidden print:hidden",
    digulir ? "py-1.5 shadow-sm" : "py-3",
    arah === "turun" && digulir ? "-translate-y-full" : "translate-y-0",
  ].join(" ");

  return (
    <>
      {/* Sidebar untuk layar lebar: header dengan tombol collapse, lalu menu */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col gap-6 border-r border-teks/10 bg-kartu p-3 transition-[width] duration-300 md:flex print:hidden ${
          ciut ? "w-16" : "w-60"
        }`}
      >
        <div className={`flex items-center ${ciut ? "justify-center" : "justify-between gap-2"}`}>
          {!ciut && (
            <div className="min-w-0 px-1">
              <p className="truncate text-lg font-bold text-teks">Data RT/RW</p>
              <p className="truncate text-xs text-teks/60">{namaPeran}</p>
            </div>
          )}
          <button
            onClick={gantiCiut}
            aria-label={ciut ? "Buka sidebar" : "Ciutkan sidebar"}
            title={ciut ? "Buka sidebar" : "Ciutkan sidebar"}
            className="rounded-md p-2 text-teks hover:bg-latar"
          >
            {ciut ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
        </div>
        <DaftarLink izin={izin} ciut={ciut} />
      </aside>

      {/* Bar atas untuk layar kecil (HP) */}
      <div className={kelasHeader}>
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
            <DaftarLink izin={izin} onPilih={() => setTerbuka(false)} />
          </div>
        </div>
      )}
    </>
  );
}
