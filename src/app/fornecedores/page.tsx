"use client";
import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { fornecedores } from "@/lib/mock-data";
import { fetchFornecedores } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { formatCurrency, getScoreColor, getScoreLabel } from "@/lib/utils";
import { Search, AlertTriangle, ShieldAlert, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";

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
  const [lista, setLista] = useState(fornecedores);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    fetchFornecedores()
      .then((data) => { setLista(data.items); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const filtered = useMemo(() => {
    return lista.filter((f) => {
      const matchSearch = search === "" || f.razaoSocial.toLowerCase().includes(search.toLowerCase()) || f.cnpj.includes(search);
      const matchStatus = statusFilter === "all" || f.statusFornecedor === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [lista, search, statusFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => a.scoreFiscal - b.scoreFiscal);
  }, [filtered]);

  const featured = sorted[0];
  const others = sorted.slice(1);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fornecedores</h1>
          <p className="text-sm text-muted-foreground">Emissores das notas importadas e crédito potencial por fornecedor</p>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={carregar} disabled={carregando}>
            {carregando ? "Carregando..." : "Atualizar"}
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="text" placeholder="Buscar por razão social ou CNPJ..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Status</SelectItem>
              <SelectItem value="ativo">Ativo</SelectItem>
              <SelectItem value="irregular">Irregular</SelectItem>
              <SelectItem value="suspenso">Suspenso</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Featured Supplier - Highest Risk */}
        {featured && featured.scoreFiscal < 50 && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 border border-red-200 shadow-[var(--shadow-card)]">
            <div className="flex items-start gap-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-bold text-red-700">Fornecedor em Alerta</h3>
              </div>
            </div>
            <div className="flex items-center gap-6 mt-4">
              <ScoreRing score={featured.scoreFiscal} size={100} />
              <div className="flex-1">
                <h4 className="text-lg font-bold text-foreground">{featured.razaoSocial}</h4>
                <p className="text-sm text-muted-foreground">{featured.cnpj} | {featured.uf} - {featured.municipio}</p>
                <p className="text-xs mt-1"><StatusBadge status={featured.statusFornecedor} /></p>
                <div className="grid grid-cols-3 gap-4 mt-3">
                  <div><p className="text-xs text-muted-foreground">Crédito Potencial</p><p className="text-sm font-bold text-foreground">{formatCurrency(featured.totalCreditoPotencial)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Crédito Bloqueado</p><p className="text-sm font-bold text-red-600">{formatCurrency(featured.creditoBloqueado)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Pendências</p><p className="text-sm font-bold text-orange-600">{featured.pendencias}</p></div>
                </div>
                <p className="text-sm text-red-600 mt-2 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> Fornecedor com alto risco fiscal. R$ {featured.creditoBloqueado.toLocaleString("pt-BR")} em créditos podem ser comprometidos.</p>
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="destructive"><Bell className="w-4 h-4" /> Notificar</Button>
                <Button variant="outline">Ver Detalhes</Button>
              </div>
            </div>
          </div>
        )}

        {/* Supplier Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 stagger-children">
          {others.map((fornecedor) => (
            <div key={fornecedor.id} className="bg-card rounded-xl p-6 shadow-[var(--shadow-card)] border border-card-border card-hover">
              <div className="flex items-start gap-4">
                <ScoreRing score={fornecedor.scoreFiscal} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-foreground">{fornecedor.razaoSocial}</h4>
                      <p className="text-xs text-muted-foreground">{fornecedor.cnpj}</p>
                    </div>
                    <StatusBadge status={fornecedor.statusFornecedor} />
                  </div>
                  <p className={`text-xs font-medium mt-1 ${getScoreColor(fornecedor.scoreFiscal)}`}>
                    Score: {getScoreLabel(fornecedor.scoreFiscal)}
                  </p>

                  <div className="grid grid-cols-3 gap-3 mt-3">
                    <div className="bg-muted/50 rounded-lg p-2"><p className="text-xs text-muted-foreground">Potencial</p><p className="text-sm font-bold text-foreground">{formatCurrency(fornecedor.totalCreditoPotencial)}</p></div>
                    <div className="bg-muted/50 rounded-lg p-2"><p className="text-xs text-muted-foreground">Bloqueado</p><p className={`text-sm font-bold ${fornecedor.creditoBloqueado > 0 ? "text-red-600" : "text-foreground"}`}>{formatCurrency(fornecedor.creditoBloqueado)}</p></div>
                    <div className="bg-muted/50 rounded-lg p-2"><p className="text-xs text-muted-foreground">Disponível</p><p className="text-sm font-bold text-green-600">{formatCurrency(fornecedor.creditoDisponivel)}</p></div>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span>Docs 12m: {fornecedor.ultimos12Meses.totalDocumentos}</span>
                    <span>Diverg: {fornecedor.ultimos12Meses.divergencias}</span>
                    <span>Atrasos: {fornecedor.ultimos12Meses.atrasos}</span>
                    <span className={fornecedor.ultimos12Meses.regularizado ? "text-green-500" : "text-red-500"}>
                      {fornecedor.ultimos12Meses.regularizado ? "✓ Regular" : "✗ Irregular"}
                    </span>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <Button size="sm">Ver Detalhes</Button>
                    {fornecedor.scoreFiscal < 60 && (
                      <Button variant="outline" size="sm">Notificar</Button>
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
