"use client";

// Manajemen akun pengurus (admin): tambah akun, ubah peran, dan reset password.
import { useEffect, useState } from "react";
import { UserPlus, KeyRound } from "lucide-react";
import { GAYA_INPUT, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_SEKUNDER, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Akun = { id: number; username: string; nama: string; peran: string; perlu_ganti_password: number };

const NAMA_PERAN: Record<string, string> = { admin: "Ketua RW (Admin)", ketua_rt: "Ketua RT", sekretaris: "Sekretaris", bendahara: "Bendahara" };

export default function PenggunaManajemen() {
  const [daftar, setDaftar] = useState<Akun[]>([]);
  const [pesan, setPesan] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [sementara, setSementara] = useState<{ nama: string; password: string } | null>(null);
  const [form, setForm] = useState({ username: "", nama: "", peran: "sekretaris", password: "" });

  function muatUlang() {
    fetch("/api/pengguna").then(async (r) => {
      const d = await r.json();
      if (!r.ok) return setPesanError(d.pesan ?? "Gagal memuat akun.");
      setDaftar(d.pengguna);
    });
  }

  useEffect(muatUlang, []);

  async function tambah(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    setPesanError(null);
    const respons = await fetch("/api/pengguna", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await respons.json();
    if (!respons.ok) return setPesanError(d.pesan ?? "Gagal membuat akun.");
    setPesan(`Akun ${form.username} dibuat. Pengguna wajib mengganti password saat pertama masuk.`);
    setForm({ username: "", nama: "", peran: "sekretaris", password: "" });
    muatUlang();
  }

  async function ubahPeran(akun: Akun, peran: string) {
    setPesan(null);
    setPesanError(null);
    const respons = await fetch(`/api/pengguna/${akun.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ peran }),
    });
    const d = await respons.json();
    if (!respons.ok) return setPesanError(d.pesan ?? "Gagal mengubah peran.");
    setPesan(`Peran ${akun.nama} diperbarui.`);
    muatUlang();
  }

  async function resetPassword(akun: Akun) {
    if (!window.confirm(`Buat password sementara untuk ${akun.nama}? Sesi masuknya akan dihentikan.`)) return;
    setPesan(null);
    setPesanError(null);
    const respons = await fetch(`/api/pengguna/${akun.id}/reset-password`, { method: "POST" });
    const d = await respons.json();
    if (!respons.ok) return setPesanError(d.pesan ?? "Gagal membuat password sementara.");
    setSementara({ nama: akun.nama, password: d.password_sementara });
    muatUlang();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={tambah} className="space-y-4 rounded-xl bg-kartu p-4 shadow-sm md:p-6">
        <h2 className="flex items-center gap-2 font-semibold"><UserPlus className="h-4 w-4" /> Tambah akun</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="u-username" className={GAYA_LABEL}>Username</label>
            <input id="u-username" className={GAYA_INPUT} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="contoh: sekretaris2" required />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="u-nama" className={GAYA_LABEL}>Nama lengkap</label>
            <input id="u-nama" className={GAYA_INPUT} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="u-peran" className={GAYA_LABEL}>Peran</label>
            <select id="u-peran" className={GAYA_INPUT} value={form.peran} onChange={(e) => setForm({ ...form, peran: e.target.value })}>
              {Object.entries(NAMA_PERAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="u-password" className={GAYA_LABEL}>Password awal (minimal 8)</label>
            <input id="u-password" type="password" className={GAYA_INPUT} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required />
          </div>
        </div>
        <button type="submit" className={GAYA_TOMBOL_UTAMA}>Buat akun</button>
      </form>

      {pesan && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{pesan}</p>}
      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      {sementara && (
        <div role="alert" className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm">
          <p className="font-semibold">Password sementara untuk {sementara.nama}:</p>
          <p className="font-mono text-base">{sementara.password}</p>
          <p className={GAYA_KETERANGAN}>Catat sekarang dan berikan kepada yang bersangkutan. Password ini tidak akan ditampilkan lagi.</p>
          <button onClick={() => setSementara(null)} className={GAYA_TOMBOL_SEKUNDER}>Sudah dicatat</button>
        </div>
      )}

      <div className="divide-y divide-teks/10 overflow-hidden rounded-xl bg-kartu shadow-sm">
        {daftar.map((a) => (
          <div key={a.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_auto] md:items-center">
            <div>
              <p className="font-medium">{a.nama}</p>
              <p className={GAYA_KETERANGAN}>@{a.username}{Number(a.perlu_ganti_password) === 1 && " · wajib ganti password"}</p>
            </div>
            <select aria-label={`Peran ${a.nama}`} className={GAYA_INPUT} value={a.peran} onChange={(e) => ubahPeran(a, e.target.value)}>
              {Object.entries(NAMA_PERAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={() => resetPassword(a)} className={`${GAYA_TOMBOL_SEKUNDER} gap-1`}>
              <KeyRound className="h-3.5 w-3.5" /> Reset password
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
