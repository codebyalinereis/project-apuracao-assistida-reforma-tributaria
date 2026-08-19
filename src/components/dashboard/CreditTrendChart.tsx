"use client";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ChartDataPoint } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { CHART_COLORS } from "@/lib/chart-theme";

interface CreditTrendChartProps {
  data: ChartDataPoint[];
}

export default function CreditTrendChart({ data }: CreditTrendChartProps) {
  return (
    <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex flex-col min-h-[300px]">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="text-sm font-semibold text-foreground">Evolução de Créditos IBS/CBS</h3>
        <span className="text-[11px] text-muted-foreground">Últimos 12 meses</span>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.2} />
                <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gray + "33"} />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke={CHART_COLORS.gray} tickLine={false} />
            <YAxis tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10 }} stroke={CHART_COLORS.gray} tickLine={false} axisLine={false} />
            <Tooltip formatter={(value) => [formatCurrency(value as number), "Créditos"]} />
            <Area type="monotone" dataKey="valor" stroke={CHART_COLORS.primary} fill="url(#colorGradient)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
