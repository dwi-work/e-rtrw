// Halaman awal Tahap 0. Akan diganti dengan halaman login dan beranda di tahap berikutnya.
export default function HalamanAwal() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold text-teks">Data RT/RW</h1>
      <p className="text-teks/70">Kerangka proyek sudah berjalan.</p>
      <span className="rounded-full bg-aksen px-4 py-1 text-sm font-medium text-white">
        Tahap 0 selesai
      </span>
    </main>
  );
}
