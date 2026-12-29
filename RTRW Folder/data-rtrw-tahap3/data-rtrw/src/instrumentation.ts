// Dipanggil sekali saat server Next.js dinyalakan (npm run dev atau npm start).
// Di sini database dibuat dan data contoh diisi, kalau belum ada.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getDb } = await import("@/lib/database");
    getDb();
  }
}
