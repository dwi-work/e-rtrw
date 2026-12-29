// Pemeriksaan izin di server. Dipakai di setiap route yang dilindungi.
import { getDb } from "@/lib/database";
import { jawabanError, penggunaSaatIni, type Pengguna } from "@/lib/auth";
import { DAFTAR_IZIN } from "@/lib/izin-daftar";

// Daftar kunci izin yang dimiliki sebuah peran
export function izinUntukPeran(peran: string): string[] {
  if (peran === "admin") return DAFTAR_IZIN.map((i) => i.kunci);
  const baris = getDb().prepare("SELECT izin FROM hak_akses WHERE peran = ?").all(peran) as { izin: string }[];
  return baris.map((b) => b.izin);
}

// Dipakai di route handler: pengguna harus login, belum wajib ganti password, dan punya izin
export async function wajibIzin(izin: string): Promise<{ pengguna: Pengguna } | { respons: Response }> {
  const pengguna = await penggunaSaatIni();
  if (!pengguna) return { respons: jawabanError(401, "Silakan masuk terlebih dahulu.") };
  if (pengguna.perlu_ganti_password) return { respons: jawabanError(403, "Silakan ganti password terlebih dahulu.") };
  if (!izinUntukPeran(pengguna.peran).includes(izin)) {
    return { respons: jawabanError(403, "Peran Anda tidak boleh mengakses fitur ini.") };
  }
  return { pengguna };
}
