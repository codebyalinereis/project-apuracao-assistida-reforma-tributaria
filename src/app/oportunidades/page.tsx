"use client";
import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { oportunidades } from "@/lib/mock-data";
import { fetchOportunidades } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Target, ArrowRight, Star } from "lucide-react";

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
  const [lista, setLista] = useState(oportunidades);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    fetchOportunidades()
      .then((data) => { setLista(data); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const filtered = useMemo(() => {
    return lista.filter((o) => {
      const matchSearch = search === "" || o.titulo.toLowerCase().includes(search.toLowerCase()) || o.razaoSocial.toLowerCase().includes(search.toLowerCase());
      const matchTipo = tipoFilter === "all" || o.tipo === tipoFilter;
      const matchPrioridade = prioridadeFilter === "all" || o.prioridade === prioridadeFilter;
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchTipo && matchPrioridade && matchStatus;
    });
  }, [lista, search, tipoFilter, prioridadeFilter, statusFilter]);

  const totalValue = filtered.reduce((sum, o) => sum + o.valorEstimado, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Oportunidades</h1>
          <p className="text-sm text-muted-foreground">Saldos credores e divergências identificados nos períodos apurados</p>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={carregar} disabled={carregando}>
            {carregando ? "Carregando..." : "Atualizar"}
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-children">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 shadow-[var(--shadow-card)] border border-green-200">
            <p className="text-sm text-green-600">Total Estimado</p>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalValue)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border"><p className="text-sm text-muted-foreground">Abertas</p><p className="text-xl font-bold text-green-700">{filtered.filter(o => o.status === "aberta").length}</p></div>
          <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border"><p className="text-sm text-muted-foreground">Em Andamento</p><p className="text-xl font-bold text-yellow-600">{filtered.filter(o => o.status === "em_andamento").length}</p></div>
          <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border"><p className="text-sm text-muted-foreground">Concluídas</p><p className="text-xl font-bold text-green-600">{filtered.filter(o => o.status === "concluida").length}</p></div>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="text" placeholder="Buscar oportunidades..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={tipoFilter} onValueChange={(v) => v && setTipoFilter(v)}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Todos Tipos" /></SelectTrigger>
            <SelectContent>{Object.entries(tipoLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={prioridadeFilter} onValueChange={(v) => v && setPrioridadeFilter(v)}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Todas Prioridades" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="critica">Crítica</SelectItem><SelectItem value="alta">Alta</SelectItem><SelectItem value="media">Média</SelectItem><SelectItem value="baixa">Baixa</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Todos Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="aberta">Aberta</SelectItem><SelectItem value="em_andamento">Em Andamento</SelectItem><SelectItem value="concluida">Concluída</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Opportunity Cards */}
        <div className="space-y-4">
          {filtered.map((oportunidade) => (
            <div key={oportunidade.id} className={`bg-card rounded-xl shadow-[var(--shadow-card)] border-l-4 ${prioridadeColors[oportunidade.prioridade as keyof typeof prioridadeColors]} p-5 card-hover`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary" className="bg-green-50 text-green-700">{tipoLabels[oportunidade.tipo] || oportunidade.tipo}</Badge>
                    <StatusBadge status={oportunidade.status} />
                    {(oportunidade.prioridade === "critica" || oportunidade.prioridade === "alta") && (
                      <Star className={`w-4 h-4 ${oportunidade.prioridade === "critica" ? "text-red-500 fill-red-500" : "text-orange-500 fill-orange-500"}`} />
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{oportunidade.titulo}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{oportunidade.descricao}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{oportunidade.razaoSocial}</span><span>•</span>
                    <span>Identificada em {formatDate(oportunidade.dataIdentificacao)}</span>
                    {oportunidade.dataLimite && <><span>•</span><span>Prazo: {formatDate(oportunidade.dataLimite)}</span></>}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(oportunidade.valorEstimado)}</p>
                  <Button variant="ghost" className="mt-2 text-green-700 hover:text-green-800">
                    Ver Detalhes <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border">
            <Target className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-lg text-muted-foreground">Nenhuma oportunidade encontrada</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
