"use client";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { formatNumber } from "@/lib/utils";

const statuses = [
  { label: "Documentos Validados", value: 12847, icon: CheckCircle, color: "text-green-600" },
  { label: "Divergências Encontradas", value: 1234, icon: XCircle, color: "text-red-600" },
  { label: "Pendentes de Análise", value: 567, icon: Clock, color: "text-yellow-600" },
  { label: "Créditos em Risco", value: 89, icon: AlertTriangle, color: "text-orange-600" },
];

export default function StatusSummary() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-800 mb-6">Resumo de Status</h3>
      <div className="grid grid-cols-4 gap-0">
        {statuses.map((status, index) => {
          const IconComp = status.icon;
          return (
            <div
              key={status.label}
              className={`flex flex-col items-center gap-2 py-4 ${index < statuses.length - 1 ? "border-r border-slate-200" : ""}`}
            >
              <IconComp className={`w-8 h-8 ${status.color}`} />
              <p className="text-2xl font-bold text-slate-800">{formatNumber(status.value)}</p>
              <p className="text-sm text-slate-500 text-center">{status.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
