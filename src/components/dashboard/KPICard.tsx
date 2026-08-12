"use client";
import { type LucideIcon } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: "blue" | "green" | "yellow" | "red";
  change?: number;
  changeLabel?: string;
}

const colorMap = {
  blue: { bg: "bg-blue-50", icon: "text-blue-600" },
  green: { bg: "bg-green-50", icon: "text-green-600" },
  yellow: { bg: "bg-yellow-50", icon: "text-yellow-600" },
  red: { bg: "bg-red-50", icon: "text-red-600" },
};

export default function KPICard({ title, value, icon: Icon, color, change, changeLabel }: KPICardProps) {
  const colors = colorMap[color];
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm card-hover">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colors.bg}`}>
          <Icon className={`w-6 h-6 ${colors.icon}`} />
        </div>
        {change !== undefined && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${change >= 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
            {change >= 0 ? "↑" : "↓"} {change}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-800">{formatCurrency(value)}</p>
      <p className="text-sm text-slate-500 mt-1">{title}</p>
      {changeLabel && (
        <p className="text-xs text-slate-400 mt-1">{changeLabel}</p>
      )}
    </div>
  );
}
