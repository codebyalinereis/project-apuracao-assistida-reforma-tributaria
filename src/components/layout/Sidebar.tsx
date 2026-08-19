"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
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
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/apuracao", label: "Apuração Assistida", icon: ClipboardCheck },
  { href: "/creditos-ibs-cbs", label: "Créditos IBS/CBS", icon: CreditCard },
  { href: "/documentos-fiscais", label: "Documentos Fiscais", icon: FileText },
  { href: "/fornecedores", label: "Fornecedores", icon: Building2 },
  { href: "/oportunidades", label: "Oportunidades", icon: Target },
  // Módulos desabilitados temporariamente — descomentar quando for usar
  // { href: "/simulador", label: "Simulador", icon: Calculator },
  // { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  // { href: "/precificacao", label: "Precificação", icon: DollarSign },
  { href: "/api-reforma", label: "API Reforma", icon: Code2 },
];

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 flex flex-col text-slate-200 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
      style={{ background: "linear-gradient(180deg, #1e3a5f 0%, #162d4a 100%)" }}
      role="navigation"
      aria-label="Navegação principal"
    >
      {/* Logo Apura */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0" style={{ background: "#00A79D" }}>
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold text-white whitespace-nowrap tracking-tight">Apura</h1>
            <p className="text-xs whitespace-nowrap" style={{ color: "#c9a227" }}>Clareza em cada decisão</p>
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
                  ? "text-white"
                  : "hover:bg-white/10 text-slate-300"
              )}
              style={isActive ? { background: "#2d6a4f" } : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Gov badge */}
      {!isCollapsed && (
        <div className="mx-2 mb-2">
          <div className="rounded-md px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wider" style={{ background: "#c9a227", color: "#1b4332" }}>
            Apuração Assistida
          </div>
        </div>
      )}

      {/* Collapse Toggle */}
      <div className="border-t border-white/10 p-2">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center justify-center w-full py-2 rounded-md hover:bg-white/10 transition-colors"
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
