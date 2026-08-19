"use client";
import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { fornecedores } from "@/lib/mock-data";
import { formatCurrency, getScoreColor, getScoreLabel, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Search, Building2, AlertTriangle, TrendingDown, TrendingUp, Shield, ShieldAlert, Bell } from "lucide-react";

function ScoreRing({ score, size = 80 }: { score: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const colorClass = score >= 80 ? "text-green-500" : score >= 60 ? "text-yellow-500" : score >= 40 ? "text-orange-500" : "text-red-500";
  const strokeColor = score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : score >= 40 ? "#f97316" : "#ef4444";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={strokeColor} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="score-ring-animated transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-lg font-bold ${colorClass}`}>{score}</span>
        <span className="text-[10px] text-slate-400">/100</span>
      </div>
    </div>
  );
}

export default function FornecedoresPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return fornecedores.filter((f) => {
      const matchSearch = search === "" || f.razaoSocial.toLowerCase().includes(search.toLowerCase()) || f.cnpj.includes(search);
      const matchStatus = statusFilter === "all" || f.statusFornecedor === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [search, statusFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => a.scoreFiscal - b.scoreFiscal);
  }, [filtered]);

  const featured = sorted[0];
  const others = sorted.slice(1);

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Fornecedores</h1>
          <p className="text-sm text-slate-500">Score fiscal e impacto nos créditos tributários</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Buscar por razão social ou CNPJ..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="all">Todos Status</option>
            <option value="ativo">Ativo</option>
            <option value="irregular">Irregular</option>
            <option value="suspenso">Suspenso</option>
          </select>
        </div>

        {/* Featured Supplier - Highest Risk */}
        {featured && featured.scoreFiscal < 50 && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 border border-red-200 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-bold text-red-700">Fornecedor em Alerta</h3>
              </div>
            </div>
            <div className="flex items-center gap-6 mt-4">
              <ScoreRing score={featured.scoreFiscal} size={100} />
              <div className="flex-1">
                <h4 className="text-lg font-bold text-slate-800">{featured.razaoSocial}</h4>
                <p className="text-sm text-slate-500">{featured.cnpj} | {featured.uf} - {featured.municipio}</p>
                <p className="text-xs mt-1"><span className={`px-2 py-0.5 rounded-full ${getStatusColor(featured.statusFornecedor)}`}>{getStatusLabel(featured.statusFornecedor)}</span></p>
                <div className="grid grid-cols-3 gap-4 mt-3">
                  <div><p className="text-xs text-slate-500">Crédito Potencial</p><p className="text-sm font-bold text-slate-800">{formatCurrency(featured.totalCreditoPotencial)}</p></div>
                  <div><p className="text-xs text-slate-500">Crédito Bloqueado</p><p className="text-sm font-bold text-red-600">{formatCurrency(featured.creditoBloqueado)}</p></div>
                  <div><p className="text-xs text-slate-500">Pendências</p><p className="text-sm font-bold text-orange-600">{featured.pendencias}</p></div>
                </div>
                <p className="text-sm text-red-600 mt-2 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Fornecedor com alto risco fiscal. R$ {featured.creditoBloqueado.toLocaleString("pt-BR")} em créditos podem ser comprometidos.</p>
              </div>
              <div className="flex flex-col gap-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"><Bell className="w-4 h-4" /> Notificar</button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 rounded-lg text-sm border hover:bg-slate-50">Ver Detalhes</button>
              </div>
            </div>
          </div>
        )}

        {/* Supplier Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {others.map((fornecedor) => (
            <div key={fornecedor.id} className="bg-white rounded-xl p-6 shadow-sm card-hover">
              <div className="flex items-start gap-4">
                <ScoreRing score={fornecedor.scoreFiscal} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">{fornecedor.razaoSocial}</h4>
                      <p className="text-xs text-slate-400">{fornecedor.cnpj}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(fornecedor.statusFornecedor)}`}>
                      {getStatusLabel(fornecedor.statusFornecedor)}
                    </span>
                  </div>
                  <p className={`text-xs font-medium mt-1 ${getScoreColor(fornecedor.scoreFiscal)}`}>
                    Score: {getScoreLabel(fornecedor.scoreFiscal)}
                  </p>

                  <div className="grid grid-cols-3 gap-3 mt-3">
                    <div className="bg-slate-50 rounded-lg p-2"><p className="text-xs text-slate-400">Potencial</p><p className="text-sm font-bold text-slate-700">{formatCurrency(fornecedor.totalCreditoPotencial)}</p></div>
                    <div className="bg-slate-50 rounded-lg p-2"><p className="text-xs text-slate-400">Bloqueado</p><p className={`text-sm font-bold ${fornecedor.creditoBloqueado > 0 ? "text-red-600" : "text-slate-700"}`}>{formatCurrency(fornecedor.creditoBloqueado)}</p></div>
                    <div className="bg-slate-50 rounded-lg p-2"><p className="text-xs text-slate-400">Disponível</p><p className="text-sm font-bold text-green-600">{formatCurrency(fornecedor.creditoDisponivel)}</p></div>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                    <span>Docs 12m: {fornecedor.ultimos12Meses.totalDocumentos}</span>
                    <span>Diverg: {fornecedor.ultimos12Meses.divergencias}</span>
                    <span>Atrasos: {fornecedor.ultimos12Meses.atrasos}</span>
                    <span className={fornecedor.ultimos12Meses.regularizado ? "text-green-500" : "text-red-500"}>
                      {fornecedor.ultimos12Meses.regularizado ? "✓ Regular" : "✗ Irregular"}
                    </span>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button className="px-3 py-1.5 text-xs bg-green-700 text-white rounded-lg hover:bg-green-800">Ver Detalhes</button>
                    {fornecedor.scoreFiscal < 60 && (
                      <button className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg hover:bg-slate-50">Notificar</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
