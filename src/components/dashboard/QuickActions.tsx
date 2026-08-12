"use client";
import { FileSearch, Calculator, Upload, Download, RefreshCw, Plus } from "lucide-react";
import Link from "next/link";

const actions = [
  { href: "/documentos-fiscais", label: "Auditar Documentos", icon: FileSearch, color: "text-blue-600 bg-blue-50" },
  { href: "/simulador", label: "Simulador", icon: Calculator, color: "text-green-600 bg-green-50" },
  { href: "#", label: "Importar SPED", icon: Upload, color: "text-purple-600 bg-purple-50" },
  { href: "#", label: "Exportar Relatório", icon: Download, color: "text-amber-600 bg-amber-50" },
  { href: "/fornecedores", label: "Ver Fornecedores", icon: RefreshCw, color: "text-teal-600 bg-teal-50" },
  { href: "/oportunidades", label: "Nova Oportunidade", icon: Plus, color: "text-rose-600 bg-rose-50" },
];

export default function QuickActions() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Ações Rápidas</h3>
      <div className="grid grid-cols-3 gap-3">
        {actions.map((action) => {
          const IconComp = action.icon;
          return (
            <Link
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 p-4 rounded-lg bg-slate-50 hover:bg-blue-50 transition-colors"
            >
              <div className={`p-2 rounded-lg ${action.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-slate-600 text-center">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
