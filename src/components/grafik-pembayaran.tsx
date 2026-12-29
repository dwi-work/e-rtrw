"use client";

// Grafik batang total pembayaran iuran per bulan (memakai Recharts)
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Titik = { label: string; total: number; jumlah_bayar: number };

const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export default function GrafikPembayaran({ data }: { data: Titik[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2A24" strokeOpacity={0.1} vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#1F2A24" }} tickLine={false} axisLine={false} />
        <YAxis
          tick={{ fontSize: 12, fill: "#1F2A24" }}
          tickLine={false}
          axisLine={false}
          width={64}
          tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}rb` : String(v))}
        />
        <Tooltip
          formatter={(value) => [rupiah(Number(value)), "Total dibayar"]}
          cursor={{ fill: "#3FA573", fillOpacity: 0.08 }}
        />
        <Bar dataKey="total" fill="#3FA573" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
