"use client";
import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { alertasCompliance, eventosFiscais } from "@/lib/mock-data";
import { fetchAlertas, fetchEventos, marcarAlertaComoLido } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { ShieldCheck, Bell, AlertTriangle, Info, AlertCircle, CheckCircle, Clock, Send, Eye, Edit, Plus } from "lucide-react";

const severityTabs = [
  { value: "all", label: "Todos" },
  { value: "critico", label: "Críticos" },
  { value: "atencao", label: "Atenção" },
  { value: "aviso", label: "Avisos" },
  { value: "info", label: "Info" },
];

const severityIcons: Record<string, React.ElementType> = {
  info: Bell,
  aviso: Info,
  atencao: AlertTriangle,
  critico: AlertCircle,
};

const severityColors: Record<string, string> = {
  info: "text-blue-500",
  aviso: "text-yellow-500",
  atencao: "text-orange-500",
  critico: "text-red-500",
};

export default function CompliancePage() {
  const [severityFilter, setSeverityFilter] = useState("all");
  const [alertas, setAlertas] = useState(alertasCompliance);
  const [eventos, setEventos] = useState(eventosFiscais);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    Promise.all([fetchAlertas(), fetchEventos()])
      .then(([a, e]) => { setAlertas(a); setEventos(e); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const marcarLido = (id: string) => {
    marcarAlertaComoLido(id).then(carregar).catch(() => toast.error("Não foi possível marcar como lido"));
  };

  const filteredAlertas = useMemo(() => {
    return alertas.filter(a => severityFilter === "all" || a.severidade === severityFilter);
  }, [alertas, severityFilter]);

  const alertasCount = useMemo(() => ({
    total: alertas.length,
    critico: alertas.filter(a => a.severidade === "critico").length,
    atencao: alertas.filter(a => a.severidade === "atencao").length,
    aviso: alertas.filter(a => a.severidade === "aviso").length,
    info: alertas.filter(a => a.severidade === "info").length,
  }), [alertas]);

  const eventosCount = useMemo(() => ({
    rascunho: eventos.filter(e => e.status === "rascunho").length,
    transmitido: eventos.filter(e => e.status === "transmitido").length,
    aceito: eventos.filter(e => e.status === "aceito").length,
    rejeitado: eventos.filter(e => e.status === "rejeitado").length,
  }), [eventos]);

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Compliance</h1>
          <p className="text-sm text-slate-500">Alertas e eventos reais da esteira de apuração</p>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        <div className="flex items-center gap-3">
          <button onClick={carregar} disabled={carregando} className="px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50">
            {carregando ? "Carregando..." : "Atualizar"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ALERTAS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-700" /> Alertas
              </h2>
            </div>

            {/* Severity Summary */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Total", value: alertasCount.total, color: "bg-slate-100 text-slate-700" },
                { label: "Críticos", value: alertasCount.critico, color: "bg-red-100 text-red-700" },
                { label: "Atenção", value: alertasCount.atencao, color: "bg-orange-100 text-orange-700" },
                { label: "Avisos", value: alertasCount.aviso + alertasCount.info, color: "bg-blue-100 text-blue-700" },
              ].map(item => (
                <div key={item.label} className={`rounded-lg p-3 text-center ${item.color}`}>
                  <p className="text-xl font-bold">{item.value}</p>
                  <p className="text-xs">{item.label}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl p-1 shadow-sm inline-flex gap-1">
              {severityTabs.map(tab => (
                <button key={tab.value} onClick={() => setSeverityFilter(tab.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${severityFilter === tab.value ? "bg-green-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Alert List */}
            <div className="space-y-2">
              {filteredAlertas.map(alerta => {
                const Icon = severityIcons[alerta.severidade] || Bell;
                return (
                  <div key={alerta.id} className={`bg-white rounded-xl p-4 shadow-sm ${!alerta.lido ? "border-l-4 border-l-green-500" : ""}`}>
                    <div className="flex items-start gap-3">
                      <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${severityColors[alerta.severidade] || "text-slate-500"}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-bold text-slate-800">{alerta.titulo}</h4>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(alerta.severidade)}`}>{alerta.severidade}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{alerta.modulo}</span>
                        </div>
                        <p className="text-xs text-slate-500">{alerta.descricao}</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-slate-400">{formatDate(alerta.data)}</p>
                          {!alerta.lido && (
                            <button onClick={() => marcarLido(alerta.id)} className="text-xs text-green-700 hover:text-green-800 font-medium">Marcar como lido</button>
                          )}
                        </div>
                        <div className="mt-2 p-2 bg-slate-50 rounded-lg">
                          <p className="text-xs text-slate-600"><span className="font-medium">Ação recomendada:</span> {alerta.acaoRecomendada}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EVENTOS FISCAIS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Send className="w-5 h-5 text-green-600" /> Eventos Fiscais
              </h2>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700">
                <Plus className="w-3.5 h-3.5" /> Novo Evento
              </button>
            </div>

            {/* Event Status Summary */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Rascunho", value: eventosCount.rascunho, color: "bg-gray-100 text-gray-700" },
                { label: "Transmitido", value: eventosCount.transmitido, color: "bg-blue-100 text-blue-700" },
                { label: "Aceito", value: eventosCount.aceito, color: "bg-green-100 text-green-700" },
                { label: "Rejeitado", value: eventosCount.rejeitado, color: "bg-red-100 text-red-700" },
              ].map(item => (
                <div key={item.label} className={`rounded-lg p-3 text-center ${item.color}`}>
                  <p className="text-xl font-bold">{item.value}</p>
                  <p className="text-xs">{item.label}</p>
                </div>
              ))}
            </div>

            {/* Events Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 uppercase text-xs">
                      <th className="px-3 py-2 text-left font-medium">Tipo</th>
                      <th className="px-3 py-2 text-left font-medium">Descrição</th>
                      <th className="px-3 py-2 text-center font-medium">Status</th>
                      <th className="px-3 py-2 text-right font-medium">Valor</th>
                      <th className="px-3 py-2 text-center font-medium">Data</th>
                      <th className="px-3 py-2 text-center font-medium">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {eventos.map(evento => (
                      <tr key={evento.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-medium text-slate-700">{evento.tipo}</td>
                        <td className="px-3 py-2 text-slate-600 truncate max-w-[200px]">{evento.descricao}</td>
                        <td className="px-3 py-2 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(evento.status)}`}>
                            {getStatusLabel(evento.status)}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-medium">{formatCurrency(evento.valor)}</td>
                        <td className="px-3 py-2 text-center text-slate-400 text-xs">{formatDate(evento.dataCriacao)}</td>
                        <td className="px-3 py-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {evento.status === "rascunho" && (
                              <button className="p-1 text-slate-400 hover:text-green-600" title="Transmitir"><Send className="w-3.5 h-3.5" /></button>
                            )}
                            <button className="p-1 text-slate-400 hover:text-green-700" title="Ver"><Eye className="w-3.5 h-3.5" /></button>
                            {evento.status === "rascunho" && (
                              <button className="p-1 text-slate-400 hover:text-yellow-600" title="Editar"><Edit className="w-3.5 h-3.5" /></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
