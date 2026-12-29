// Aturan pengaturan surat (Tahap 10): penanda tangan dan format nomor surat.

// Kode yang boleh dipakai di format nomor, dan contohnya untuk pratinjau
export const KODE_NOMOR = ["{urut}", "{bulan_romawi}", "{tahun}"] as const;

export const NAMA_JENIS_SURAT: Record<string, string> = {
  ktp_kk: "Surat Pengantar Pembuatan KTP/KK",
  domisili: "Surat Keterangan Domisili",
  pindah_datang_keluar: "Surat Pengantar Pindah Datang/Keluar",
  pengantar_nikah: "Surat Pengantar Nikah",
  pengantar_akta: "Surat Pengantar Akta Kelahiran dan Kematian",
  keterangan_lahir_mati: "Surat Keterangan Kelahiran/Kematian Lingkungan",
};

// Pratinjau nomor dengan contoh nilai, supaya pengurus bisa melihat hasilnya
export function pratinjauNomor(format: string): string {
  return format
    .replaceAll("{urut}", "001")
    .replaceAll("{bulan_romawi}", "XII")
    .replaceAll("{tahun}", "2026");
}

export function cekPengaturan(penandaMentah: unknown, formatMentah: unknown): { penanda: string; format: string; pesan: string | null } {
  const penanda = String(penandaMentah ?? "").trim();
  const format = String(formatMentah ?? "").trim();

  if (!penanda) return { penanda, format, pesan: "Penanda tangan wajib diisi." };
  if (penanda.length > 50) return { penanda, format, pesan: "Penanda tangan maksimal 50 karakter." };

  if (!format) return { penanda, format, pesan: "Format nomor wajib diisi." };
  if (format.length > 80) return { penanda, format, pesan: "Format nomor maksimal 80 karakter." };

  // Hanya kode yang diizinkan yang boleh berada di dalam kurung kurawal
  const kurung = format.match(/\{[^}]*\}/g) ?? [];
  const tidakDikenal = kurung.filter((k) => !(KODE_NOMOR as readonly string[]).includes(k));
  if (tidakDikenal.length > 0) {
    return { penanda, format, pesan: `Kode tidak dikenal: ${tidakDikenal.join(", ")}. Pakai {urut}, {bulan_romawi}, atau {tahun}.` };
  }
  if (!format.includes("{urut}")) {
    return { penanda, format, pesan: "Format nomor harus memakai {urut} supaya nomor selalu berbeda." };
  }
  // Hanya karakter yang aman untuk nomor surat
  if (!/^[A-Za-z0-9{}\/\-_. ]+$/.test(format)) {
    return { penanda, format, pesan: "Format nomor hanya boleh huruf, angka, spasi, dan tanda / - _ ." };
  }

  return { penanda, format, pesan: null };
}
