// GET /api/saya: data pengguna yang sedang login
import { jawabanError, passwordAwalMasihDipakai, penggunaSaatIni } from "@/lib/auth";

export async function GET() {
  const pengguna = await penggunaSaatIni();
  if (!pengguna) return jawabanError(401, "Silakan masuk terlebih dahulu.");

  return Response.json({
    pengguna,
    peringatanPasswordAwal: passwordAwalMasihDipakai(pengguna.id),
  });
}
