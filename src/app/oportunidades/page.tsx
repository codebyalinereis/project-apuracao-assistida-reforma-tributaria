"use client";
import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { oportunidades } from "@/lib/mock-data";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Search, Target, DollarSign, ArrowRight, Star, Filter } from "lucide-react";

const prioridadeColors = {
  critica: "border-l-red-500",
  alta: "border-l-orange-500",
  media: "border-l-yellow-500",
  baixa: "border-l-sky-500",
};

const tipoLabels: Record<string, string> = {
  credito_nao_aproveitado: "Crédito Não Aproveitado",
  divergencia_tributaria: "Divergência Tributária",
  economia_estimada: "Economia Estimada",
  recuperacao: "Recuperação",
  classificacao_ncm: "Classificação NCM",
  mudanca_regime: "Mudança de Regime",
};

export default function OportunidadesPage() {
  const [search, setSearch] = useState("");
  const [tipoFilter, setTipoFilter] = useState("all");
  const [prioridadeFilter, setPrioridadeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return oportunidades.filter((o) => {
      const matchSearch = search === "" || o.titulo.toLowerCase().includes(search.toLowerCase()) || o.razaoSocial.toLowerCase().includes(search.toLowerCase());
      const matchTipo = tipoFilter === "all" || o.tipo === tipoFilter;
      const matchPrioridade = prioridadeFilter === "all" || o.prioridade === prioridadeFilter;
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchTipo && matchPrioridade && matchStatus;
    });
  }, [search, tipoFilter, prioridadeFilter, statusFilter]);

  const totalValue = filtered.reduce((sum, o) => sum + o.valorEstimado, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Oportunidades</h1>
          <p className="text-sm text-slate-500">Créditos, recuperação e economia identificados</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 shadow-sm border border-green-200">
            <p className="text-sm text-green-600">Total Estimado</p>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalValue)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm"><p className="text-sm text-slate-500">Abertas</p><p className="text-xl font-bold text-green-700">{filtered.filter(o => o.status === "aberta").length}</p></div>
          <div className="bg-white rounded-xl p-4 shadow-sm"><p className="text-sm text-slate-500">Em Andamento</p><p className="text-xl font-bold text-yellow-600">{filtered.filter(o => o.status === "em_andamento").length}</p></div>
          <div className="bg-white rounded-xl p-4 shadow-sm"><p className="text-sm text-slate-500">Concluídas</p><p className="text-xl font-bold text-green-600">{filtered.filter(o => o.status === "concluida").length}</p></div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Buscar oportunidades..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <select value={tipoFilter} onChange={(e) => setTipoFilter(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="all">Todos Tipos</option>
            {Object.entries(tipoLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={prioridadeFilter} onChange={(e) => setPrioridadeFilter(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200">
            <option value="all">Todas Prioridades</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200">
            <option value="all">Todos Status</option>
            <option value="aberta">Aberta</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluida">Concluída</option>
          </select>
        </div>

        {/* Opportunity Cards */}
        <div className="space-y-4">
          {filtered.map((oportunidade) => (
            <div key={oportunidade.id} className={`bg-white rounded-xl shadow-sm border-l-4 ${prioridadeColors[oportunidade.prioridade as keyof typeof prioridadeColors]} p-5 card-hover`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                      {tipoLabels[oportunidade.tipo] || oportunidade.tipo}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(oportunidade.status)}`}>
                      {getStatusLabel(oportunidade.status)}
                    </span>
                    {(oportunidade.prioridade === "critica" || oportunidade.prioridade === "alta") && (
                      <Star className={`w-4 h-4 ${oportunidade.prioridade === "critica" ? "text-red-500 fill-red-500" : "text-orange-500 fill-orange-500"}`} />
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">{oportunidade.titulo}</h3>
                  <p className="text-sm text-slate-500 mt-1">{oportunidade.descricao}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                    <span>{oportunidade.razaoSocial}</span>
                    <span>•</span>
                    <span>Identificada em {formatDate(oportunidade.dataIdentificacao)}</span>
                    {oportunidade.dataLimite && <span>• Prazo: {formatDate(oportunidade.dataLimite)}</span>}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(oportunidade.valorEstimado)}</p>
                  <button className="flex items-center gap-1 mt-2 text-sm text-green-700 hover:text-green-800 font-medium">
                    Ver Detalhes <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <Target className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="text-lg text-slate-400">Nenhuma oportunidade encontrada</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
