"use client";
import { Bell, Info, AlertTriangle, AlertCircle } from "lucide-react";
import type { AlertaCompliance } from "@/types";
import { formatDate, getStatusColor } from "@/lib/utils";

interface RecentAlertsProps {
  alertas: AlertaCompliance[];
}

const severityIcons = {
  info: { icon: Bell, color: "text-blue-500" },
  aviso: { icon: Info, color: "text-yellow-500" },
  atencao: { icon: AlertTriangle, color: "text-orange-500" },
  critico: { icon: AlertCircle, color: "text-red-500" },
};

export default function RecentAlerts({ alertas }: RecentAlertsProps) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-slate-800">Alertas Recentes</h3>
        <a href="/compliance" className="text-[11px] font-medium" style={{ color: "#2d6a4f" }}>Ver todos</a>
      </div>
      <div className="space-y-0 divide-y divide-slate-100 flex-1">
        {alertas.map((alerta) => {
          const sev = severityIcons[alerta.severidade as keyof typeof severityIcons] || severityIcons.info;
          const SevIcon = sev.icon;
          return (
            <div key={alerta.id} className="flex items-start gap-2 py-2">
              <SevIcon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${sev.color}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-700 truncate">{alerta.titulo}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${getStatusColor(alerta.severidade)}`}>
                    {alerta.severidade}
                  </span>
                  <span className="text-[10px] text-slate-400">{formatDate(alerta.data)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
