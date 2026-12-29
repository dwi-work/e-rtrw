"use client";

// Manajemen akun (admin): daftar akun dalam tabel, tambah akun lewat modal, dan edit akun lewat modal.
import { useEffect, useState } from "react";
import { KeyRound, Pencil, UserPlus } from "lucide-react";
import Modal from "@/components/modal";
import { GAYA_INPUT, GAYA_KETERANGAN, GAYA_LABEL, GAYA_TOMBOL_SEKUNDER, GAYA_TOMBOL_UTAMA } from "@/lib/gaya";

type Akun = { id: number; username: string; nama: string; peran: string; perlu_ganti_password: number };

const NAMA_PERAN: Record<string, string> = { admin: "Developer", ketua_rt: "Ketua RT", sekretaris: "Sekretaris", bendahara: "Bendahara" };
const FORM_KOSONG = { username: "", nama: "", peran: "sekretaris", password: "" };

export default function PenggunaManajemen() {
  const [daftar, setDaftar] = useState<Akun[]>([]);
  const [pesan, setPesan] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const [tambahTerbuka, setTambahTerbuka] = useState(false);
  const [formTambah, setFormTambah] = useState(FORM_KOSONG);
  const [pesanTambah, setPesanTambah] = useState<string | null>(null);

  const [editDengan, setEditDengan] = useState<Akun | null>(null);
  const [formEdit, setFormEdit] = useState({ nama: "", peran: "" });
  const [pesanEdit, setPesanEdit] = useState<string | null>(null);
  const [sementara, setSementara] = useState<string | null>(null);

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
    setPesanTambah(null);
    const respons = await fetch("/api/pengguna", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formTambah),
    });
    const d = await respons.json();
    if (!respons.ok) return setPesanTambah(d.pesan ?? "Gagal membuat akun.");
    setTambahTerbuka(false);
    setFormTambah(FORM_KOSONG);
    setPesan(`Akun ${formTambah.username} dibuat. Pengguna wajib mengganti password saat pertama masuk.`);
    muatUlang();
  }

  function bukaEdit(a: Akun) {
    setPesanEdit(null);
    setSementara(null);
    setFormEdit({ nama: a.nama, peran: a.peran });
    setEditDengan(a);
  }

  async function simpanEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editDengan) return;
    setPesanEdit(null);
    const respons = await fetch(`/api/pengguna/${editDengan.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formEdit),
    });
    const d = await respons.json();
    if (!respons.ok) return setPesanEdit(d.pesan ?? "Gagal menyimpan perubahan.");
    setEditDengan(null);
    setPesan("Data akun berhasil diperbarui.");
    muatUlang();
  }

  async function resetPassword() {
    if (!editDengan) return;
    if (!window.confirm(`Buat password sementara untuk ${editDengan.nama}? Sesi masuknya akan dihentikan.`)) return;
    setPesanEdit(null);
    const respons = await fetch(`/api/pengguna/${editDengan.id}/reset-password`, { method: "POST" });
    const d = await respons.json();
    if (!respons.ok) return setPesanEdit(d.pesan ?? "Gagal membuat password sementara.");
    setSementara(d.password_sementara);
    muatUlang();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Daftar akun</h2>
          <p className={GAYA_KETERANGAN}>Kelola akun pengurus dan peran masing-masing.</p>
        </div>
        <button onClick={() => { setPesanTambah(null); setTambahTerbuka(true); }} className={`shrink-0 ${GAYA_TOMBOL_UTAMA}`}>
          <UserPlus className="h-4 w-4" /> Tambah akun
        </button>
      </div>

      {pesan && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{pesan}</p>}
      {pesanError && <p role="alert" className="text-sm text-red-700">{pesanError}</p>}

      <div className="overflow-x-auto rounded-xl bg-kartu shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-teks/10 text-teks/70">
            <tr>
              <th className="px-4 py-3 font-medium">Nama</th>
              <th className="px-4 py-3 font-medium">Username</th>
              <th className="px-4 py-3 font-medium">Peran</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {daftar.map((a) => (
              <tr key={a.id} className="border-b border-teks/5 last:border-0">
                <td className="px-4 py-3 font-medium">{a.nama}</td>
                <td className="px-4 py-3">{a.username}</td>
                <td className="px-4 py-3">{NAMA_PERAN[a.peran] ?? a.peran}</td>
                <td className="px-4 py-3">
                  {Number(a.perlu_ganti_password) === 1 ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">Wajib ganti password</span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">Aktif</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => bukaEdit(a)} className="inline-flex items-center gap-1 text-aksen hover:underline">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal tambah akun */}
      <Modal judul="Tambah akun" terbuka={tambahTerbuka} onTutup={() => setTambahTerbuka(false)}>
        <form onSubmit={tambah} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="t-username" className={GAYA_LABEL}>Username</label>
              <input id="t-username" className={GAYA_INPUT} value={formTambah.username} onChange={(e) => setFormTambah({ ...formTambah, username: e.target.value })} placeholder="contoh: sekretaris2" required />
              <p className="text-xs text-teks/60">Huruf kecil, angka, atau garis bawah. 3 sampai 30 karakter.</p>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="t-nama" className={GAYA_LABEL}>Nama lengkap</label>
              <input id="t-nama" className={GAYA_INPUT} value={formTambah.nama} onChange={(e) => setFormTambah({ ...formTambah, nama: e.target.value })} required />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="t-peran" className={GAYA_LABEL}>Peran</label>
              <select id="t-peran" className={GAYA_INPUT} value={formTambah.peran} onChange={(e) => setFormTambah({ ...formTambah, peran: e.target.value })}>
                {Object.entries(NAMA_PERAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="t-password" className={GAYA_LABEL}>Password awal (minimal 8)</label>
              <input id="t-password" type="password" className={GAYA_INPUT} value={formTambah.password} onChange={(e) => setFormTambah({ ...formTambah, password: e.target.value })} minLength={8} required />
            </div>
          </div>
          {pesanTambah && <p role="alert" className="text-sm text-red-700">{pesanTambah}</p>}
          <div className="flex gap-2">
            <button type="submit" className={GAYA_TOMBOL_UTAMA}>Buat akun</button>
            <button type="button" onClick={() => setTambahTerbuka(false)} className={GAYA_TOMBOL_SEKUNDER}>Batal</button>
          </div>
        </form>
      </Modal>

      {/* Modal edit akun */}
      <Modal judul={`Edit akun: ${editDengan?.username ?? ""}`} terbuka={editDengan !== null} onTutup={() => setEditDengan(null)}>
        <form onSubmit={simpanEdit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="e-nama" className={GAYA_LABEL}>Nama lengkap</label>
              <input id="e-nama" className={GAYA_INPUT} value={formEdit.nama} onChange={(e) => setFormEdit({ ...formEdit, nama: e.target.value })} required />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="e-peran" className={GAYA_LABEL}>Peran</label>
              <select id="e-peran" className={GAYA_INPUT} value={formEdit.peran} onChange={(e) => setFormEdit({ ...formEdit, peran: e.target.value })}>
                {Object.entries(NAMA_PERAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          {pesanEdit && <p role="alert" className="text-sm text-red-700">{pesanEdit}</p>}
          <div className="flex gap-2">
            <button type="submit" className={GAYA_TOMBOL_UTAMA}>Simpan</button>
            <button type="button" onClick={() => setEditDengan(null)} className={GAYA_TOMBOL_SEKUNDER}>Batal</button>
          </div>

          <div className="space-y-2 border-t border-teks/10 pt-4">
            <p className="text-sm font-medium">Password</p>
            <button type="button" onClick={resetPassword} className={`${GAYA_TOMBOL_SEKUNDER} gap-1`}>
              <KeyRound className="h-3.5 w-3.5" /> Reset password sementara
            </button>
            {sementara && (
              <div role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
                <p className="font-semibold">Password sementara:</p>
                <p className="font-mono text-base">{sementara}</p>
                <p className={GAYA_KETERANGAN}>Catat sekarang dan berikan kepada yang bersangkutan. Password ini tidak akan ditampilkan lagi.</p>
              </div>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}
