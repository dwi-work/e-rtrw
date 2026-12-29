// Halaman utama langsung diarahkan ke beranda (yang akan mengarahkan ke masuk kalau belum login)
import { redirect } from "next/navigation";

export default function HalamanAwal() {
  redirect("/beranda");
}
