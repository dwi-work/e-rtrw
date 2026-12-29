// GET /api/hak-akses: matriks hak akses per peran (admin)
// PUT /api/hak-akses: ubah izin satu peran (admin). Admin selalu punya semua izin dan tidak bisa diubah.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson } from "@/lib/auth";
import { wajibIzin } from "@/lib/izin";
import { catatRiwayat } from "@/lib/riwayat";
import { DAFTAR_IZIN, PERAN_NON_ADMIN } from "@/lib/izin-daftar";

const NAMA_PERAN_SINGKAT: Record<string, string> = { ketua_rt: "Ketua RT", sekretaris: "Sekretaris", bendahara: "Bendahara" };

export async function GET() {
  const hasil = await wajibIzin("hak_akses.kelola");
  if ("respons" in hasil) return hasil.respons;

  const db = getDb();
  const matriks: Record<string, string[]> = {};
  for (const peran of PERAN_NON_ADMIN) {
    const baris = db.prepare("SELECT izin FROM hak_akses WHERE peran = ?").all(peran) as { izin: string }[];
    matriks[peran] = baris.map((b) => b.izin);
  }
  return Response.json({
    izin: DAFTAR_IZIN.map((i) => ({ kunci: i.kunci, grup: i.grup, nama: i.nama, bisaDiatur: i.bisaDiatur })),
    peran: PERAN_NON_ADMIN,
    matriks,
  });
}

export async function PUT(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;
  const hasil = await wajibIzin("hak_akses.kelola");
  if ("respons" in hasil) return hasil.respons;

  let data: { peran?: unknown; izin?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }
  const peran = String(data.peran ?? "");
  if (!(PERAN_NON_ADMIN as readonly string[]).includes(peran)) return jawabanError(400, "Peran tidak valid.");
  if (!Array.isArray(data.izin)) return jawabanError(400, "Daftar izin tidak valid.");

  const kunciBisaDiatur = new Set(DAFTAR_IZIN.filter((i) => i.bisaDiatur).map((i) => i.kunci));
  const pilihan = [...new Set(data.izin.map(String))];
  if (pilihan.some((k) => !kunciBisaDiatur.has(k))) return jawabanError(400, "Ada izin yang tidak dikenal atau tidak bisa diatur.");

  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM hak_akses WHERE peran = ?").run(peran);
    const tambah = db.prepare("INSERT INTO hak_akses (peran, izin) VALUES (?, ?)");
    for (const k of pilihan) tambah.run(peran, k);
    catatRiwayat(hasil.pengguna.id, `Mengubah hak akses ${NAMA_PERAN_SINGKAT[peran]} (${pilihan.length} izin)`, "hak_akses");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return Response.json({ pesan: `Hak akses ${NAMA_PERAN_SINGKAT[peran]} berhasil disimpan.` });
}
