"use client";
import { FileSearch, Calculator, Upload, Download, RefreshCw, Plus } from "lucide-react";
import Link from "next/link";

const actions = [
  { href: "/documentos-fiscais", label: "Auditar Docs", icon: FileSearch, color: "text-blue-600 bg-blue-50" },
  // { href: "/simulador", label: "Simulador", icon: Calculator, color: "text-green-600 bg-green-50" },
  { href: "#", label: "Importar SPED", icon: Upload, color: "text-purple-600 bg-purple-50" },
  { href: "#", label: "Exportar", icon: Download, color: "text-amber-600 bg-amber-50" },
  { href: "/fornecedores", label: "Fornecedores", icon: RefreshCw, color: "text-teal-600 bg-teal-50" },
  { href: "/oportunidades", label: "Oportunidade", icon: Plus, color: "text-rose-600 bg-rose-50" },
];

export default function QuickActions() {
  return (
    <div className="bg-white rounded-lg px-3 py-2 shadow-sm flex items-center gap-1">
      {actions.map((action) => {
        const IconComp = action.icon;
        return (
          <Link
            key={action.label}
            href={action.href}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors hover:bg-slate-50"
          >
            <div className={`p-1 rounded ${action.color}`}>
              <IconComp className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-medium text-slate-600 whitespace-nowrap">{action.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
