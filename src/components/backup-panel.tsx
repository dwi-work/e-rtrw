"use client";

// Tab Backup di Pengaturan: status backup otomatis dan unduh backup sekarang.
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { GAYA_KETERANGAN, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Info = { backup_otomatis_terakhir: string | null; jumlah_tersimpan: number; jumlah_maksimal: number };

export default function BackupPanel() {
  const [info, setInfo] = useState<Info | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/backup/info").then(async (r) => {
      const d = await r.json();
      if (!r.ok) return setPesanError(d.pesan ?? "Gagal memuat status backup.");
      setInfo(d);
    });
  }, []);

  function tanggal(iso: string | null) {
    if (!iso) return "Belum pernah";
    return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  }

  return (
    <div className="space-y-6 rounded-xl bg-kartu p-4 shadow-sm md:p-6">
      <div>
        <h2 className="font-semibold">Backup database</h2>
        <p className={GAYA_KETERANGAN}>
          Salinan database dibuat otomatis setiap 7 hari. Sistem menyimpan {info?.jumlah_maksimal ?? 8} salinan terakhir.
        </p>
      </div>

      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      {info && (
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-teks/70">Backup otomatis terakhir</dt>
            <dd className="font-medium">{tanggal(info.backup_otomatis_terakhir)}</dd>
          </div>
          <div>
            <dt className="text-sm text-teks/70">Salinan tersimpan di server</dt>
            <dd className="font-medium">{info.jumlah_tersimpan} dari {info.jumlah_maksimal}</dd>
          </div>
        </dl>
      )}

      <div className="space-y-2">
        <a href="/api/backup" download className={`${GAYA_TOMBOL_UTAMA} inline-flex`}>
          <Download className="h-4 w-4" /> Unduh backup sekarang
        </a>
        <p className={GAYA_KETERANGAN}>
          Simpan file hasil unduhan di tempat aman, misalnya flashdisk atau Google Drive. Salinan di server tidak menggantikan salinan di luar server.
        </p>
      </div>
    </div>
  );
}
