// Pengalihan cepat: pengguna tanpa cookie login langsung dibawa ke halaman masuk.
// Pemeriksaan sesi yang sebenarnya tetap dilakukan di layout (lihat src/lib/auth.ts).
import { NextResponse, type NextRequest } from "next/server";

const NAMA_COOKIE = "sesi_rtrw";

export function proxy(request: NextRequest) {
  const adaCookie = request.cookies.get(NAMA_COOKIE);
  if (!adaCookie) {
    const url = request.nextUrl.clone();
    url.pathname = "/masuk";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/beranda/:path*", "/warga/:path*", "/iuran/:path*", "/surat/:path*", "/pengaturan/:path*", "/riwayat/:path*", "/cetak/:path*"],
};
