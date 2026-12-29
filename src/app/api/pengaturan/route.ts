import { wajibIzin } from "@/lib/izin";
// GET /api/pengaturan: lihat pengaturan surat (admin dan ketua RT)
// PUT /api/pengaturan: ubah penanda tangan dan format nomor satu jenis surat (admin dan ketua RT).
//   Setiap perubahan dicatat di riwayat.
import { getDb } from "@/lib/database";
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { catatRiwayat } from "@/lib/riwayat";
import { cekPengaturan, NAMA_JENIS_SURAT } from "@/lib/validasi-pengaturan";

export async function GET() {
  const hasil = await wajibIzin("pengaturan.lihat");
  if ("respons" in hasil) return hasil.respons;

  const daftar = getDb()
    .prepare("SELECT jenis_surat, penanda_tangan, format_nomor FROM pengaturan_surat ORDER BY id")
    .all() as { jenis_surat: string; penanda_tangan: string; format_nomor: string }[];

  return Response.json({
    pengaturan: daftar.map((p) => ({ ...p, nama: NAMA_JENIS_SURAT[p.jenis_surat] ?? p.jenis_surat })),
  });
}

export async function PUT(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("pengaturan.ubah");
  if ("respons" in hasil) return hasil.respons;

  let data: { jenis_surat?: unknown; penanda_tangan?: unknown; format_nomor?: unknown };
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const jenis = String(data.jenis_surat ?? "");
  const db = getDb();
  const ada = db.prepare("SELECT id FROM pengaturan_surat WHERE jenis_surat = ?").get(jenis);
  if (!ada) return jawabanError(404, "Jenis surat tidak ditemukan.");

  const bersih = cekPengaturan(data.penanda_tangan, data.format_nomor);
  if (bersih.pesan) return jawabanError(400, bersih.pesan);

  db.exec("BEGIN");
  try {
    db.prepare("UPDATE pengaturan_surat SET penanda_tangan = ?, format_nomor = ? WHERE jenis_surat = ?").run(bersih.penanda, bersih.format, jenis);
    catatRiwayat(
      hasil.pengguna.id,
      `Mengubah pengaturan ${NAMA_JENIS_SURAT[jenis] ?? jenis}: penanda ${bersih.penanda}, format ${bersih.format}`,
      "pengaturan_surat"
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return Response.json({ pesan: "Pengaturan surat berhasil disimpan." });
}
