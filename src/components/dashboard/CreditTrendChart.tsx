"use client";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ChartDataPoint } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface CreditTrendChartProps {
  data: ChartDataPoint[];
}

export default function CreditTrendChart({ data }: CreditTrendChartProps) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm flex flex-col min-h-0">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="text-sm font-semibold text-slate-800">Evolucao de Creditos IBS/CBS</h3>
        <span className="text-[11px] text-slate-500">Ultimos 12 meses</span>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2d6a4f" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#2d6a4f" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8edea" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94a3b8" tickLine={false} />
            <YAxis tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10 }} stroke="#94a3b8" tickLine={false} axisLine={false} />
            <Tooltip formatter={(value) => [formatCurrency(value as number), "Creditos"]} />
            <Area type="monotone" dataKey="valor" stroke="#2d6a4f" fill="url(#colorGradient)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
