"use client";
import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { documentosFiscais } from "@/lib/mock-data";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Search, Download, Eye, FileText, CheckCircle, Clock, XCircle, ChevronDown, ChevronUp } from "lucide-react";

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

  const filtered = useMemo(() => {
    return documentosFiscais.filter((d) => {
      const matchSearch = search === "" ||
        d.chave.includes(search) ||
        d.nomeEmissor.toLowerCase().includes(search.toLowerCase()) ||
        d.cnpjEmissor.includes(search);
      const matchStatus = statusFilter === "all" || d.status === statusFilter;
      const matchTipo = tipoFilter === "all" || d.tipoOperacao === tipoFilter;
      const matchTab = activeTab === "all" || d.tipoOperacao === activeTab;
      return matchSearch && matchStatus && matchTipo && matchTab;
    });
  }, [search, statusFilter, tipoFilter, activeTab]);

  const summary = useMemo(() => ({
    total: filtered.length,
    validados: filtered.filter(d => d.status === "validado").length,
    divergentes: filtered.filter(d => d.status === "divergente").length,
    pendentes: filtered.filter(d => d.status === "pendente").length,
  }), [filtered]);

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Documentos Fiscais</h1>
          <p className="text-sm text-slate-500">Auditoria e validação de NF-e, NFC-e e CT-e</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Total Documentos", value: summary.total, icon: FileText, color: "text-green-700" },
            { label: "Validados", value: summary.validados, icon: CheckCircle, color: "text-green-600" },
            { label: "Divergentes", value: summary.divergentes, icon: XCircle, color: "text-red-600" },
            { label: "Pendentes", value: summary.pendentes, icon: Clock, color: "text-yellow-600" },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
              <item.icon className={`w-8 h-8 ${item.color}`} />
              <div>
                <p className="text-sm text-slate-500">{item.label}</p>
                <p className="text-xl font-bold text-slate-800">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl p-1 shadow-sm inline-flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.value ? "bg-green-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por chave, emissor ou CNPJ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="all">Todos Status</option>
            <option value="validado">Validado</option>
            <option value="divergente">Divergente</option>
            <option value="pendente">Pendente</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800">
            <Download className="w-4 h-4" /> Exportar
          </button>
        </div>

        {/* Documents Table */}
        <div className="space-y-2">
          {filtered.map((doc) => (
            <div key={doc.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 cursor-pointer" onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}>
                <div className="flex-1 flex items-center gap-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                    {getStatusLabel(doc.status)}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-700">{doc.nomeEmissor}</p>
                    <p className="text-xs text-slate-400">Chave: ...{doc.chave.slice(-8)} | NF {doc.numero} | CFOP {doc.cfop}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800">{formatCurrency(doc.valorTotal)}</p>
                  <p className="text-xs text-slate-400">{formatDate(doc.dataEmissao)}</p>
                </div>
                <button className="p-1.5 text-slate-400 hover:text-green-700">
                  {expandedDoc === doc.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {expandedDoc === doc.id && (
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200">
                  <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                    <div><span className="text-slate-500">NCM:</span> <span className="font-mono">{doc.ncm}</span></div>
                    <div><span className="text-slate-500">CST:</span> <span>{doc.cst}</span></div>
                    <div><span className="text-slate-500">ICMS:</span> <span className="font-medium">{formatCurrency(doc.valorICMS)}</span></div>
                    <div><span className="text-slate-500">PIS/COFINS:</span> <span className="font-medium">{formatCurrency(doc.valorPIS + doc.valorCOFINS)}</span></div>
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
                              <p className="text-sm font-medium text-slate-700">{div.descricao}</p>
                              <p className="text-xs text-slate-400">Campo: {div.campo} | Esperado: {div.valorEsperado} | Encontrado: {div.valorEncontrado}</p>
                            </div>
                            <p className="text-sm font-bold text-red-600">{formatCurrency(div.impactoFinanceiro)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end mt-3">
                    <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-green-700 hover:bg-green-50 rounded-lg">
                      <Eye className="w-4 h-4" /> Ver Detalhes Completos
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <p className="text-lg text-slate-400">Nenhum documento encontrado</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
