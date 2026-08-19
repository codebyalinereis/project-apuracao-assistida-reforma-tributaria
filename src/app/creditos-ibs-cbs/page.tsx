"use client";
import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { creditosIBS } from "@/lib/mock-data";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Search, Download, Eye, Clock, AlertTriangle, CheckCircle, Ban, FileWarning } from "lucide-react";

const statusOptions = [
  { value: "all", label: "Todos os Status" },
  { value: "disponivel", label: "Disponível" },
  { value: "bloqueado_fornecedor", label: "Bloq. Fornecedor" },
  { value: "em_risco", label: "Em Risco" },
  { value: "pendente_documentacao", label: "Pend. Documentação" },
  { value: "apropriado", label: "Apropriado" },
];

const statusIcons: Record<string, React.ElementType> = {
  disponivel: CheckCircle,
  bloqueado_fornecedor: Ban,
  em_risco: AlertTriangle,
  pendente_documentacao: FileWarning,
  apropriado: CheckCircle,
};

export default function CreditosPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return creditosIBS.filter((c) => {
      const matchSearch = search === "" ||
        c.documento.toLowerCase().includes(search.toLowerCase()) ||
        c.nomeEmissor.toLowerCase().includes(search.toLowerCase()) ||
        c.cnpjEmissor.includes(search);
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [search, statusFilter]);

  const totals = useMemo(() => ({
    total: filtered.reduce((sum, c) => sum + c.valorTotalCredito, 0),
    disponiveis: filtered.filter(c => c.status === "disponivel").reduce((sum, c) => sum + c.valorTotalCredito, 0),
    bloqueados: filtered.filter(c => c.status === "bloqueado_fornecedor").reduce((sum, c) => sum + c.valorTotalCredito, 0),
    risco: filtered.filter(c => c.status === "em_risco").reduce((sum, c) => sum + c.valorTotalCredito, 0),
  }), [filtered]);

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Central de Créditos IBS/CBS</h1>
          <p className="text-sm text-slate-500">Gestão de créditos disponíveis, bloqueados e em risco</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Total de Créditos", value: totals.total, color: "text-green-700" },
            { label: "Disponíveis", value: totals.disponiveis, color: "text-green-600" },
            { label: "Bloqueados", value: totals.bloqueados, color: "text-yellow-600" },
            { label: "Em Risco", value: totals.risco, color: "text-red-600" },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className={`text-xl font-bold ${item.color}`}>{formatCurrency(item.value)}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por NF, emissor ou CNPJ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition-colors">
            <Download className="w-4 h-4" />
            Exportar
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase text-xs">
                  <th className="px-4 py-3 text-left font-medium">NF</th>
                  <th className="px-4 py-3 text-left font-medium">Emissor</th>
                  <th className="px-4 py-3 text-left font-medium">NCM</th>
                  <th className="px-4 py-3 text-right font-medium">Crédito IBS</th>
                  <th className="px-4 py-3 text-right font-medium">Crédito CBS</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 text-center font-medium">Status</th>
                  <th className="px-4 py-3 text-center font-medium">Data</th>
                  <th className="px-4 py-3 text-center font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((credito) => {
                  const StatusIcon = statusIcons[credito.status] || FileWarning;
                  return (
                    <tr key={credito.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800">{credito.documento}</td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-slate-700">{credito.nomeEmissor}</p>
                          <p className="text-xs text-slate-400">{credito.cnpjEmissor}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs">{credito.ncm}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[150px]">{credito.descricaoNCM}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{formatCurrency(credito.valorCreditoIBS)}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatCurrency(credito.valorCreditoCBS)}</td>
                      <td className="px-4 py-3 text-right font-bold text-slate-800">{formatCurrency(credito.valorTotalCredito)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(credito.status)}`}>
                          <StatusIcon className="w-3 h-3" />
                          {getStatusLabel(credito.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-slate-500">{formatDate(credito.dataEmissao)}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button className="p-1.5 text-slate-400 hover:text-green-700 hover:bg-green-50 rounded transition-colors" title="Ver detalhes">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors" title="Acompanhar">
                            <Clock className="w-4 h-4" />
                          </button>
                          {credito.status === "em_risco" && (
                            <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Alerta">
                              <AlertTriangle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <p className="text-lg">Nenhum crédito encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros de busca</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
