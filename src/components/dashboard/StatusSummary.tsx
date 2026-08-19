"use client";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { formatNumber } from "@/lib/utils";

const statuses = [
  { label: "Validados", value: 12847, icon: CheckCircle, color: "text-green-600" },
  { label: "Divergências", value: 1234, icon: XCircle, color: "text-red-600" },
  { label: "Pendentes", value: 567, icon: Clock, color: "text-yellow-600" },
  { label: "Em Risco", value: 89, icon: AlertTriangle, color: "text-orange-600" },
];

export default function StatusSummary() {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm flex flex-col">
      <h3 className="text-sm font-semibold text-slate-800 mb-3">Resumo de Status</h3>
      <div className="grid grid-cols-2 gap-2 flex-1">
        {statuses.map((status, index) => {
          const IconComp = status.icon;
          return (
            <div key={status.label} className="flex items-center gap-2 p-2 rounded-md" style={{ background: "#f5f7f5" }}>
              <IconComp className={`w-4 h-4 flex-shrink-0 ${status.color}`} />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800">{formatNumber(status.value)}</p>
                <p className="text-[10px] text-slate-500 leading-tight">{status.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
