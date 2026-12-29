// Pembuat password sementara dan aturan password.
import crypto from "node:crypto";

// Huruf dan angka yang mudah dibaca (tanpa 0, O, 1, l, I)
const KARAKTER = "abcdefghjkmnpqrstuvwxyz23456789";
export const MIN_PASSWORD = 8;

export function buatPasswordSementara(panjang = 10): string {
  const bytes = crypto.randomBytes(panjang);
  return Array.from(bytes, (b) => KARAKTER[b % KARAKTER.length]).join("");
}
