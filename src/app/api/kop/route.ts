import { wajibIzin } from "@/lib/izin";
// GET /api/kop: kop, logo, kota, lingkungan, dan nama penanda tangan (semua peran yang sudah login)
// PUT /api/kop: ubah pengaturan kop (admin dan ketua RT). Logo null = hapus logo.
import { jawabanError, pastikanJson, wajibLogin } from "@/lib/auth";
import { ambilKop, cekLogo, JUMLAH_BARIS_KOP, simpanKop, type Lingkungan } from "@/lib/kop";
import { catatRiwayat } from "@/lib/riwayat";
import { getDb } from "@/lib/database";

export async function GET() {
  const hasil = await wajibLogin();
  if ("respons" in hasil) return hasil.respons;
  return Response.json(ambilKop());
}

export async function PUT(request: Request) {
  const salah = pastikanJson(request);
  if (salah) return salah;

  const hasil = await wajibIzin("pengaturan.ubah");
  if ("respons" in hasil) return hasil.respons;

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return jawabanError(400, "Data yang dikirim tidak valid.");
  }

  const baris = Array.isArray(data.baris) ? data.baris.map((b) => String(b ?? "").trim()) : [];
  if (baris.length !== JUMLAH_BARIS_KOP) return jawabanError(400, "Kop harus berisi 4 baris.");
  if (baris.some((b) => b.length > 120)) return jawabanError(400, "Tiap baris kop maksimal 120 karakter.");

  const lingkungan = String(data.jenis_lingkungan ?? "RT");
  if (lingkungan !== "RT" && lingkungan !== "RW") return jawabanError(400, "Lingkungan harus RT atau RW.");

  const tambahan = {
    kota: String(data.kota ?? "").trim(),
    jenis_lingkungan: lingkungan as Lingkungan,
    nama_ketua_rt: String(data.nama_ketua_rt ?? "").trim(),
    nama_ketua_rw: String(data.nama_ketua_rw ?? "").trim(),
  };
  if (tambahan.kota.length > 60) return jawabanError(400, "Nama kota maksimal 60 karakter.");
  if (tambahan.nama_ketua_rt.length > 60 || tambahan.nama_ketua_rw.length > 60) {
    return jawabanError(400, "Nama ketua maksimal 60 karakter.");
  }

  let logo: string | null | undefined = undefined;
  if (data.logo === null) logo = null;
  else if (typeof data.logo === "string") {
    const pesan = cekLogo(data.logo);
    if (pesan) return jawabanError(400, pesan);
    logo = data.logo;
  }

  const db = getDb();
  db.exec("BEGIN");
  try {
    simpanKop(baris, logo, tambahan);
    catatRiwayat(hasil.pengguna.id, "Mengubah kop surat dan data penanda tangan" + (logo === undefined ? "" : logo === null ? " (logo dihapus)" : " (logo diubah)"), "pengaturan_umum");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return Response.json({ pesan: "Kop surat berhasil disimpan." });
}
