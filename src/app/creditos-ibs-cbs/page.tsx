"use client";
import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { creditosIBS } from "@/lib/mock-data";
import { fetchCreditos } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Download, Eye, Clock, AlertTriangle, CheckCircle, Ban, FileWarning, type LucideIcon } from "lucide-react";

const statusOptions = [
  { value: "all", label: "Todos os Status" },
  { value: "disponivel", label: "Disponível" },
  { value: "bloqueado_fornecedor", label: "Bloq. Fornecedor" },
  { value: "em_risco", label: "Em Risco" },
  { value: "pendente_documentacao", label: "Pend. Documentação" },
  { value: "apropriado", label: "Apropriado" },
];

const statusIcons: Record<string, LucideIcon> = {
  disponivel: CheckCircle,
  bloqueado_fornecedor: Ban,
  em_risco: AlertTriangle,
  pendente_documentacao: FileWarning,
  apropriado: CheckCircle,
};

export default function CreditosPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [creditos, setCreditos] = useState(creditosIBS);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    fetchCreditos({})
      .then((data) => { setCreditos(data.creditos); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const filtered = useMemo(() => {
    return creditos.filter((c) => {
      const matchSearch = search === "" ||
        c.documento.toLowerCase().includes(search.toLowerCase()) ||
        c.nomeEmissor.toLowerCase().includes(search.toLowerCase()) ||
        c.cnpjEmissor.includes(search);
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [creditos, search, statusFilter]);

  const totals = useMemo(() => ({
    total: filtered.reduce((sum, c) => sum + c.valorTotalCredito, 0),
    disponiveis: filtered.filter(c => c.status === "disponivel").reduce((sum, c) => sum + c.valorTotalCredito, 0),
    bloqueados: filtered.filter(c => c.status === "bloqueado_fornecedor").reduce((sum, c) => sum + c.valorTotalCredito, 0),
    risco: filtered.filter(c => c.status === "em_risco").reduce((sum, c) => sum + c.valorTotalCredito, 0),
  }), [filtered]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Central de Créditos IBS/CBS</h1>
          <p className="text-sm text-muted-foreground">Créditos das notas de entrada importadas, calculados pelo motor local</p>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={carregar} disabled={carregando}>
            {carregando ? "Carregando..." : "Atualizar"}
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-children">
          {[
            { label: "Total de Créditos", value: totals.total, color: "text-green-700" },
            { label: "Disponíveis", value: totals.disponiveis, color: "text-green-600" },
            { label: "Bloqueados", value: totals.bloqueados, color: "text-yellow-600" },
            { label: "Em Risco", value: totals.risco, color: "text-red-600" },
          ].map((item) => (
            <div key={item.label} className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`text-xl font-bold ${item.color}`}>{formatCurrency(item.value)}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por NF, emissor ou CNPJ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button><Download className="w-4 h-4 mr-2" />Exportar</Button>
        </div>

        {/* Table */}
        <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-left">NF</TableHead>
                <TableHead className="text-left">Emissor</TableHead>
                <TableHead className="text-left">NCM</TableHead>
                <TableHead className="text-right">Crédito IBS</TableHead>
                <TableHead className="text-right">Crédito CBS</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Data</TableHead>
                <TableHead className="text-center">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((credito) => {
                const StatusIcon = statusIcons[credito.status] || FileWarning;
                return (
                  <TableRow key={credito.id}>
                    <TableCell className="font-medium text-foreground">{credito.documento}</TableCell>
                    <TableCell>
                      <p className="font-medium text-foreground">{credito.nomeEmissor}</p>
                      <p className="text-xs text-muted-foreground">{credito.cnpjEmissor}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-mono text-xs">{credito.ncm}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[150px]">{credito.descricaoNCM}</p>
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(credito.valorCreditoIBS)}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(credito.valorCreditoCBS)}</TableCell>
                    <TableCell className="text-right font-bold text-foreground">{formatCurrency(credito.valorTotalCredito)}</TableCell>
                    <TableCell className="text-center"><StatusBadge status={credito.status} icon={StatusIcon} /></TableCell>
                    <TableCell className="text-center text-muted-foreground">{formatDate(credito.dataEmissao)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" title="Ver detalhes"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" title="Acompanhar"><Clock className="w-4 h-4" /></Button>
                        {credito.status === "em_risco" && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50" title="Alerta"><AlertTriangle className="w-4 h-4" /></Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg">Nenhum crédito encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros de busca</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
