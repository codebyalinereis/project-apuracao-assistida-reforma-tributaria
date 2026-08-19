"use client";
import { Bell, Search, User, ChevronDown } from "lucide-react";

export default function Header() {
  return (
    <header className="h-16 bg-white border-b flex items-center justify-between px-6 sticky top-0 z-10" style={{ borderColor: "#dce3dc" }}>
      {/* Search */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar CNPJ, NF, fornecedor..."
            className="w-full pl-10 pr-4 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ background: "#f5f7f5", borderColor: "#dce3dc" }}
          />
          {/* focus ring via inline style hack — Tailwind arbitrary can't use CSS var */}
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-green-50 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User */}
        <div className="flex items-center gap-2 pl-4 border-l" style={{ borderColor: "#dce3dc" }}>
          <div className="flex items-center justify-center w-8 h-8 rounded-full" style={{ background: "#e8f0e8" }}>
            <User className="w-4 h-4" style={{ color: "#2d6a4f" }} />
          </div>
          <span className="text-sm font-medium text-slate-700">Aline Reis</span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </header>
  );
}
