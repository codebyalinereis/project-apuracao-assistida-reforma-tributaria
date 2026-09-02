"use client";
import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { documentosFiscais } from "@/lib/mock-data";
import { fetchDocumentos } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Search, Download, Eye, FileText, CheckCircle, Clock, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/status-badge";

const tabs = [
  { value: "all", label: "Todos" },
  { value: "reconhecida", label: "Reconhecidas" },
  { value: "nao_reconhecida", label: "Não Reconhecidas" },
  { value: "uso_consumo", label: "Uso/Consumo" },
];

export default function DocumentosFiscaisPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tipoFilter, setTipoFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [documentos, setDocumentos] = useState(documentosFiscais);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    fetchDocumentos()
      .then((data) => { setDocumentos(data.items); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const filtered = useMemo(() => {
    return documentos.filter((d) => {
      const matchSearch = search === "" ||
        d.chave.includes(search) ||
        d.nomeEmissor.toLowerCase().includes(search.toLowerCase()) ||
        d.cnpjEmissor.includes(search);
      const matchStatus = statusFilter === "all" || d.status === statusFilter;
      const matchTipo = tipoFilter === "all" || d.tipoOperacao === tipoFilter;
      const matchTab = activeTab === "all" || d.tipoOperacao === activeTab;
      return matchSearch && matchStatus && matchTipo && matchTab;
    });
  }, [documentos, search, statusFilter, tipoFilter, activeTab]);

  const summary = useMemo(() => ({
    total: filtered.length,
    validados: filtered.filter(d => d.status === "validado").length,
    divergentes: filtered.filter(d => d.status === "divergente").length,
    pendentes: filtered.filter(d => d.status === "pendente").length,
  }), [filtered]);

  const renderDocumentList = (docs: typeof documentosFiscais) => (
    <>
      {/* Filters */}
      <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por chave, emissor ou CNPJ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Todos Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos Status</SelectItem>
            <SelectItem value="validado">Validado</SelectItem>
            <SelectItem value="divergente">Divergente</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
          </SelectContent>
        </Select>
        <Button>
          <Download className="w-4 h-4" /> Exportar
        </Button>
      </div>

      {/* Documents List */}
      <div className="space-y-2">
        {docs.map((doc) => (
          <div key={doc.id} className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border overflow-hidden">
            <div className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 cursor-pointer" onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}>
              <div className="flex-1 flex items-center gap-4">
                <StatusBadge status={doc.status} />
                <div>
                  <p className="text-sm font-medium text-foreground">{doc.nomeEmissor}</p>
                  <p className="text-xs text-muted-foreground">Chave: ...{doc.chave.slice(-8)} | NF {doc.numero} | CFOP {doc.cfop}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground">{formatCurrency(doc.valorTotal)}</p>
                <p className="text-xs text-muted-foreground">{formatDate(doc.dataEmissao)}</p>
              </div>
              <Button variant="ghost" size="icon" className="p-1.5">
                {expandedDoc === doc.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>

            {expandedDoc === doc.id && (
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200">
                <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                  <div><span className="text-muted-foreground">NCM:</span> <span className="font-mono">{doc.ncm}</span></div>
                  <div><span className="text-muted-foreground">CST:</span> <span>{doc.cst}</span></div>
                  <div><span className="text-muted-foreground">ICMS:</span> <span className="font-medium">{formatCurrency(doc.valorICMS)}</span></div>
                  <div><span className="text-muted-foreground">PIS/COFINS:</span> <span className="font-medium">{formatCurrency(doc.valorPIS + doc.valorCOFINS)}</span></div>
                </div>

                {doc.divergencias.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-red-600 mb-2">Divergências ({doc.divergencias.length})</h4>
                    <div className="space-y-2">
                      {doc.divergencias.map((div, i) => (
                        <div key={i} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-red-100">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${div.severidade === "critica" ? "bg-red-100 text-red-700" : div.severidade === "alta" ? "bg-orange-100 text-orange-700" : "bg-yellow-100 text-yellow-700"}`}>
                            {div.severidade}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">{div.descricao}</p>
                            <p className="text-xs text-muted-foreground">Campo: {div.campo} | Esperado: {div.valorEsperado} | Encontrado: {div.valorEncontrado}</p>
                          </div>
                          <p className="text-sm font-bold text-red-600">{formatCurrency(div.impactoFinanceiro)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end mt-3">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4" /> Ver Detalhes Completos
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {docs.length === 0 && (
        <div className="text-center py-12 bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border">
          <p className="text-lg text-muted-foreground">Nenhum documento encontrado</p>
        </div>
      )}
    </>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Documentos Fiscais</h1>
          <p className="text-sm text-muted-foreground">NF-e importadas por upload de XML</p>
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
            { label: "Total Documentos", value: summary.total, icon: FileText, color: "text-green-700" },
            { label: "Validados", value: summary.validados, icon: CheckCircle, color: "text-green-600" },
            { label: "Divergentes", value: summary.divergentes, icon: XCircle, color: "text-red-600" },
            { label: "Pendentes", value: summary.pendentes, icon: Clock, color: "text-yellow-600" },
          ].map((item) => (
            <div key={item.label} className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex items-center gap-3">
              <item.icon className={`w-8 h-8 ${item.color}`} />
              <div>
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="text-xl font-bold text-foreground">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => v && setActiveTab(v)}>
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab}>
            {renderDocumentList(filtered)}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
