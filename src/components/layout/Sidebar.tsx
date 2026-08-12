"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  FileText,
  Building2,
  Target,
  Calculator,
  ShieldCheck,
  DollarSign,
  Code2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/creditos-ibs-cbs", label: "Créditos IBS/CBS", icon: CreditCard },
  { href: "/documentos-fiscais", label: "Documentos Fiscais", icon: FileText },
  { href: "/fornecedores", label: "Fornecedores", icon: Building2 },
  { href: "/oportunidades", label: "Oportunidades", icon: Target },
  { href: "/simulador", label: "Simulador", icon: Calculator },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/precificacao", label: "Precificação", icon: DollarSign },
  { href: "/api-reforma", label: "API Reforma", icon: Code2 },
];

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 flex flex-col bg-slate-900 text-slate-300 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
      role="navigation"
      aria-label="Navegação principal"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700">
        <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg flex-shrink-0">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold text-white whitespace-nowrap">Reforma Tributária</h1>
            <p className="text-xs text-slate-400 whitespace-nowrap">Portal de Gestão</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 pt-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 py-2 px-3 rounded-md mx-2 mb-1 transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "hover:bg-slate-700 text-slate-300"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="border-t border-slate-700 p-2">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center justify-center w-full py-2 rounded-md hover:bg-slate-700 transition-colors"
          aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>
    </aside>
  );
}
