// Bahan surat (Tahap 11): keterangan tiap jenis surat dan pembuatan nomor.

export const KETERANGAN_JENIS: Record<string, string> = {
  ktp_kk: "digunakan sebagai pengantar pembuatan atau pembaruan KTP dan Kartu Keluarga",
  domisili: "menerangkan bahwa yang bersangkutan benar-benar bertempat tinggal di alamat tersebut",
  pindah_datang_keluar: "digunakan sebagai pengantar pindah datang atau pindah keluar",
  pengantar_nikah: "digunakan sebagai pengantar pendaftaran pernikahan (Model N1 sampai N4)",
  pengantar_akta: "digunakan sebagai pengantar pencatatan akta kelahiran atau kematian",
  keterangan_lahir_mati: "menerangkan peristiwa kelahiran atau kematian sebagai laporan awal di lingkungan",
};

// Mengubah nomor bulan (1-12) menjadi angka romawi, misalnya 12 menjadi XII
export function bulanRomawi(bulan: number): string {
  return ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][bulan - 1];
}

// Mengisi format nomor dengan nilai sebenarnya
export function isiFormatNomor(format: string, urut: number, bulan: number, tahun: number): string {
  return format
    .replaceAll("{urut}", String(urut).padStart(3, "0"))
    .replaceAll("{bulan_romawi}", bulanRomawi(bulan))
    .replaceAll("{tahun}", String(tahun));
}
