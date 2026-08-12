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
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">Alertas Recentes</h3>
        <a href="/compliance" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Ver todos</a>
      </div>
      <div className="space-y-0 divide-y divide-slate-100">
        {alertas.map((alerta) => {
          const sev = severityIcons[alerta.severidade as keyof typeof severityIcons] || severityIcons.info;
          const SevIcon = sev.icon;
          return (
            <div key={alerta.id} className={`flex items-start gap-3 py-3 px-1 ${!alerta.lido ? "bg-blue-50/50 -mx-2 px-2 rounded" : ""}`}>
              <SevIcon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${sev.color}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{alerta.titulo}</p>
                <p className="text-xs text-slate-500 truncate">{alerta.descricao}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(alerta.severidade)}`}>
                    {alerta.severidade}
                  </span>
                  <span className="text-xs text-slate-400">{formatDate(alerta.data)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
