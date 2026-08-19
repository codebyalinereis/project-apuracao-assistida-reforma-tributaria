"use client";
import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: "blue" | "green" | "yellow" | "red";
  change?: number;
}

const colorMap = {
  blue: { bg: "bg-blue-50", icon: "text-blue-600" },
  green: { bg: "bg-green-50", icon: "text-green-600" },
  yellow: { bg: "bg-amber-50", icon: "text-amber-600" },
  red: { bg: "bg-red-50", icon: "text-red-600" },
};

export default function KPICard({ title, value, icon: Icon, color, change }: KPICardProps) {
  const colors = colorMap[color];
  return (
    <div className="bg-card rounded-lg p-3 shadow-[var(--shadow-card)] card-hover border border-card-border">
      <div className="flex items-center justify-between">
        <div className={`p-2 rounded-md ${colors.bg}`}>
          <Icon className={`w-4 h-4 ${colors.icon}`} />
        </div>
        {change !== undefined && (
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full flex items-center gap-0.5 ${change >= 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
            {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-lg font-bold text-foreground mt-2">{formatCurrency(value)}</p>
      <p className="text-[11px] text-muted-foreground">{title}</p>
    </div>
  );
}
