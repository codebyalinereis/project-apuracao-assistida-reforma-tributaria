"use client";
import { Bell, Search, User, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-card-border flex items-center justify-between px-6 sticky top-0 z-10">
      {/* Search */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar CNPJ, NF, fornecedor..."
            className="w-full pl-10 pr-4 py-2 bg-background border-card-border"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </Button>

        {/* User */}
        <div className="flex items-center gap-2 pl-4 border-l border-card-border">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-50">
            <User className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm font-medium text-slate-700">Aline Reis</span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
