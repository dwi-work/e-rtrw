"use client";

// Mendeteksi arah gulir halaman. Dipakai untuk menyembunyikan header saat menggulir ke bawah
// dan memunculkannya lagi saat menggulir ke atas.
import { useEffect, useState } from "react";

export function useScrollArah() {
  const [arah, setArah] = useState<"naik" | "turun">("naik");
  const [digulir, setDigulir] = useState(false);

  useEffect(() => {
    let terakhir = window.scrollY;
    let sedangProses = false;

    const tangani = () => {
      if (sedangProses) return;
      sedangProses = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const selisih = y - terakhir;
        // Abaikan gerakan kecil supaya header tidak berkedip
        if (Math.abs(selisih) > 6) {
          setArah(selisih > 0 ? "turun" : "naik");
          terakhir = y;
        }
        setDigulir(y > 24);
        sedangProses = false;
      });
    };

    window.addEventListener("scroll", tangani, { passive: true });
    return () => window.removeEventListener("scroll", tangani);
  }, []);

  return { arah, digulir };
}
