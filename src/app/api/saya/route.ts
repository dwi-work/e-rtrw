// GET /api/saya: data pengguna yang sedang login, beserta izin (hak akses) yang dimilikinya
import { jawabanError, passwordAwalMasihDipakai, penggunaSaatIni } from "@/lib/auth";
import { izinUntukPeran } from "@/lib/izin";

export async function GET() {
  const pengguna = await penggunaSaatIni();
  if (!pengguna) return jawabanError(401, "Silakan masuk terlebih dahulu.");

  return Response.json({
    pengguna,
    izin: izinUntukPeran(pengguna.peran),
    peringatanPasswordAwal: passwordAwalMasihDipakai(pengguna.id),
  });
}
