"use client";
import { useState, useMemo, useCallback, Fragment } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { apuracaoPeriodos, apuracaoDetalhes, webhookEvents as initialEvents } from "@/lib/mock-data";
import {
  formatCurrency,
  formatDate,
  formatPeriod,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import {
  Search,
  Eye,
  RefreshCw,
  CheckSquare,
  FileText,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ArrowDownLeft,
  AlertCircle,
  Wallet,
  Download,
  Send,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Clock,
} from "lucide-react";

// ── Constants ──────────────────────────────────────────────────────────

const tipoColor: Record<string, string> = {
  debito: "bg-red-100 text-red-800",
  credito: "bg-green-100 text-green-800",
  pagamento: "bg-blue-100 text-blue-800",
};

const tipoLabel: Record<string, string> = {
  debito: "Débito",
  credito: "Crédito",
  pagamento: "Pagamento",
};

const statusTimelineColor: Record<string, string> = {
  sucesso: "bg-green-500",
  pendente: "bg-yellow-500",
  erro: "bg-red-500",
  info: "bg-blue-500",
};

// ── Toast type ───────────────────────────────────────────────────────────

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

// ── Modal type ───────────────────────────────────────────────────────────

interface ModalState {
  type: "solicitar" | "transmitir" | "guia" | null;
  data: Record<string, unknown>;
}

// ── Page ──────────────────────────────────────────────────────────────────

export default function ApuracaoPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("2025-11");
  const [tipoFilter, setTipoFilter] = useState<string>("todos");
  const [search, setSearch] = useState("");
  const [expandedPeriod, setExpandedPeriod] = useState<string | null>(null);

  // Transmission state
  const [loading, setLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [modal, setModal] = useState<ModalState>({ type: null, data: {} });
  const [guiaResult, setGuiaResult] = useState<Record<string, unknown> | null>(null);

  // Local events timeline (mutable — actions add events here)
  const [localEvents, setLocalEvents] = useState(initialEvents);

  // Toast auto-dismiss
  const showToast = useCallback((message: string, type: Toast["type"] = "success") => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Add event to timeline
  const addEvent = useCallback((tipo: string, descricao: string, status: string) => {
    const newEvent = {
      id: `LOC-${Date.now()}`,
      tipo,
      descricao,
      data: new Date().toISOString(),
      status,
    };
    setLocalEvents((prev) => [newEvent, ...prev]);
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────

  const handleSolicitar = async () => {
    setLoading("solicitar");
    try {
      const res = await fetch("/api/v1/apuracao/solicitar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(modal.data),
      });
      const data = await res.json();
      if (data.ok) {
        showToast(`Apuração solicitada! Tiquete: ${data.tiquete}`, "success");
        addEvent("solicitacao", `Apuração solicitada — tiquete ${data.tiquete}`, "pendente");
        setModal({ type: null, data: {} });
      } else {
        showToast(data.error || "Erro ao solicitar", "error");
      }
    } catch {
      showToast("Erro de conexão com o servidor", "error");
    } finally {
      setLoading(null);
    }
  };

  const handleTransmitir = async () => {
    const periodo = String(modal.data.periodo);
    setLoading("transmitir");
    try {
      const res = await fetch(`/api/v1/apuracao/${periodo}/transmitir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.ok) {
        showToast("Apuração transmitida com sucesso!", "success");
        addEvent("transmissao", `Apuração ${formatPeriod(periodo)} transmitida — aguardando confirmação`, "pendente");
        setModal({ type: null, data: {} });
      } else {
        showToast(data.error || "Erro ao transmitir", "error");
      }
    } catch {
      showToast("Erro de conexão com o servidor", "error");
    } finally {
      setLoading(null);
    }
  };

  const handleGerarGuia = async () => {
    const periodo = String(modal.data.periodo);
    setLoading("guia");
    try {
      const res = await fetch(`/api/v1/apuracao/${periodo}/gerar-guia`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.ok) {
        setGuiaResult(data);
        showToast(`Guia ${data.guia} gerada com sucesso!`, "success");
        addEvent("guia", `Guia de pagamento ${data.guia} gerada — vencimento ${data.vencimento}`, "sucesso");
        setModal({ type: null, data: {} });
      } else {
        showToast(data.error || "Erro ao gerar guia", "error");
      }
    } catch {
      showToast("Erro de conexão com o servidor", "error");
    } finally {
      setLoading(null);
    }
  };

  // ── KPI cards ──────────────────────────────────────────────────────────

  const currentPeriod = useMemo(
    () => apuracaoPeriodos.find((p) => p.periodo === selectedPeriod) ?? apuracaoPeriodos[0],
    [selectedPeriod]
  );

  const periodItems = useMemo(
    () => apuracaoDetalhes.filter((d) => d.periodo === selectedPeriod),
    [selectedPeriod]
  );

  const filteredDetalhes = useMemo(() => {
    return apuracaoDetalhes.filter((d) => {
      const matchSearch =
        search === "" ||
        d.documento.toLowerCase().includes(search.toLowerCase()) ||
        d.nomeContraparte.toLowerCase().includes(search.toLowerCase()) ||
        d.cnpjContraparte.includes(search) ||
        d.ncm.includes(search);
      const matchTipo = tipoFilter === "todos" || d.tipo === tipoFilter;
      return matchSearch && matchTipo;
    });
  }, [search, tipoFilter]);

  const detailTotals = useMemo(
    () => ({
      debitos: filteredDetalhes.filter((d) => d.tipo === "debito").reduce((s, d) => s + d.valorIBS, 0),
      creditos: filteredDetalhes.filter((d) => d.tipo === "credito").reduce((s, d) => s + d.valorIBS, 0),
      pagamentos: filteredDetalhes.filter((d) => d.tipo === "pagamento").reduce((s, d) => s + d.valorIBS, 0),
    }),
    [filteredDetalhes]
  );

  const kpiCards = [
    { label: "Total Débitos IBS", value: currentPeriod.totalDebitosIBS, color: "text-red-600", iconBg: "bg-red-50", icon: ArrowRight },
    { label: "Total Créditos IBS", value: currentPeriod.totalCreditosIBS, color: "text-green-600", iconBg: "bg-green-50", icon: ArrowDownLeft },
    { label: "Saldo a Pagar (IBS)", value: currentPeriod.saldoIBS, color: "text-amber-600", iconBg: "bg-amber-50", icon: AlertCircle },
    { label: "Pagamentos", value: currentPeriod.totalPagamentos, color: "text-blue-600", iconBg: "bg-blue-50", icon: Wallet },
  ];

  // ── Action buttons per status ──────────────────────────────────────────

  const getActionButtons = (period: typeof apuracaoPeriodos[0]) => {
    const status = period.statusApuracao;
    const btns: { label: string; icon: React.ElementType; color: string; onClick: () => void; disabled?: boolean }[] = [];

    if (status === "recebida" || status === "conciliada") {
      btns.push({
        label: "Transmitir",
        icon: Send,
        color: "bg-green-700 hover:bg-green-800",
        onClick: () => setModal({ type: "transmitir", data: { ...period } }),
      });
    }
    if (status === "recebida" || status === "conciliada" || status === "transmitida") {
      btns.push({
        label: "Gerar Guia",
        icon: FileText,
        color: "bg-blue-600 hover:bg-blue-700",
        onClick: () => setModal({ type: "guia", data: { ...period } }),
      });
    }
    if (status === "em_processamento" || status === "transmitida") {
      btns.push({
        label: status === "em_processamento" ? "Aguardando..." : "Aguardando confirmação",
        icon: Clock,
        color: "bg-slate-200 text-slate-500 cursor-not-allowed",
        onClick: () => {},
        disabled: true,
      });
    }
    if (status === "erro") {
      btns.push({
        label: "Retificar",
        icon: AlertTriangle,
        color: "bg-amber-600 hover:bg-amber-700",
        onClick: () => showToast("Funcionalidade de retificação em desenvolvimento", "info"),
      });
    }
    if (status === "paga") {
      btns.push({
        label: "Ver Guia",
        icon: FileText,
        color: "bg-blue-600 hover:bg-blue-700",
        onClick: () => showToast("Visualização de guias em desenvolvimento", "info"),
      });
    }
    return btns;
  };

  // ── Get today's date for default period ───────────────────────────────────
  const today = new Date();
  const defaultPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">

        {/* Toast notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all ${
            toast.type === "success" ? "bg-green-50 text-green-800 border border-green-200" :
            toast.type === "error" ? "bg-red-50 text-red-800 border border-red-200" :
            "bg-blue-50 text-blue-800 border border-blue-200"
          }`}>
            {toast.type === "success" && <CheckCircle2 className="w-4 h-4" />}
            {toast.type === "error" && <AlertCircle className="w-4 h-4" />}
            {toast.type === "info" && <AlertCircle className="w-4 h-4" />}
            {toast.message}
            <button onClick={() => setToast(null)} className="ml-2 p-0.5 hover:bg-black/5 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Modal Overlay */}
        {modal.type && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !loading && setModal({ type: null, data: {} })}>
            <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full mx-4" onClick={(e) => e.stopPropagation()}>
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">
                  {modal.type === "solicitar" && "Solicitar Apuração"}
                  {modal.type === "transmitir" && "Confirmar Transmissão"}
                  {modal.type === "guia" && "Gerar Guia de Pagamento"}
                </h2>
                <button onClick={() => setModal({ type: null, data: {} })} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 py-5 space-y-4">
                {modal.type === "solicitar" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">CNPJ</label>
                      <input type="text" defaultValue="11222333000181" className="w-full px-4 py-2.5 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 font-mono" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Período de Apuração</label>
                      <input type="month" defaultValue={defaultPeriod} className="w-full px-4 py-2.5 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Descrição (opcional)</label>
                      <input type="text" placeholder="Ex: Apuração mensal de Janeiro/2026" className="w-full px-4 py-2.5 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                      <p className="font-medium">⚡ Isto solicitará o cálculo de débitos e créditos à Receita Federal.</p>
                      <p className="mt-1">O resultado será entregue via webhook e aparecerá na tabela de períodos.</p>
                    </div>
                  </>
                )}

                {modal.type === "transmitir" && (
                  <>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Período</span>
                        <span className="font-bold text-slate-800">{formatPeriod(String(modal.data.periodo))}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Débitos IBS</span>
                        <span className="font-bold text-red-600">{formatCurrency(Number(modal.data.totalDebitosIBS))}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Créditos IBS</span>
                        <span className="font-bold text-green-600">{formatCurrency(Number(modal.data.totalCreditosIBS))}</span>
                      </div>
                      <div className="border-t border-slate-200 pt-3">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-slate-800">Saldo a Pagar (IBS)</span>
                          <span className="font-bold text-amber-600">{formatCurrency(Number(modal.data.saldoIBS))}</span>
                        </div>
                        <div className="flex justify-between text-sm mt-1">
                          <span className="text-slate-600">Saldo a Pagar (CBS)</span>
                          <span className="font-bold text-amber-600">{formatCurrency(Number(modal.data.saldoCBS))}</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-xs text-indigo-800">
                      <p className="font-medium">📤 Ao transmitir, você confirma os valores calculados e envia a apuração para a Receita Federal.</p>
                      <p className="mt-1">O resultado será processado e confirmado via webhook.</p>
                    </div>
                  </>
                )}

                {modal.type === "guia" && (
                  <>
                    {guiaResult ? (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-blue-600 uppercase font-medium">Guia de Pagamento</p>
                            <p className="text-xl font-bold text-blue-900 font-mono">{String(guiaResult.guia)}</p>
                          </div>
                          <button
                            onClick={() => navigator.clipboard.writeText(String(guiaResult.linhaDigitavel))}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            title="Copiar linha digitável"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="bg-white rounded-lg p-3 border border-blue-100">
                            <p className="text-xs text-slate-500">Período</p>
                            <p className="font-medium">{formatPeriod(String(guiaResult.periodo))}</p>
                          </div>
                          <div className="bg-white rounded-lg p-3 border border-blue-100">
                            <p className="text-xs text-slate-500">Vencimento</p>
                            <p className="font-medium">{String(guiaResult.vencimento)}</p>
                          </div>
                        </div>
                        <div className="bg-white rounded-lg p-3 border border-blue-100">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Valor IBS</span>
                            <span className="font-bold">{formatCurrency(Number(guiaResult.valorIBS))}</span>
                          </div>
                          <div className="flex justify-between text-sm mt-1">
                            <span className="text-slate-600">Valor CBS</span>
                            <span className="font-bold">{formatCurrency(Number(guiaResult.valorCBS))}</span>
                          </div>
                          <div className="border-t border-slate-200 mt-2 pt-2">
                            <div className="flex justify-between text-sm">
                              <span className="font-bold text-slate-800">Valor Total</span>
                              <span className="text-lg font-bold text-blue-700">{formatCurrency(Number(guiaResult.valorTotal))}</span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-slate-100 rounded-lg p-3 text-center">
                          <p className="text-[10px] text-slate-500 uppercase">Linha Digitável</p>
                          <p className="font-mono text-lg tracking-wider text-slate-800 mt-1">{String(guiaResult.linhaDigitavel)}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Período</span>
                          <span className="font-bold text-slate-800">{formatPeriod(String(modal.data.periodo))}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Saldo IBS</span>
                          <span className="font-bold text-red-600">{formatCurrency(Number(modal.data.saldoIBS))}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Saldo CBS</span>
                          <span className="font-bold text-red-600">{formatCurrency(Number(modal.data.saldoCBS))}</span>
                        </div>
                        <div className="border-t border-slate-200 pt-3">
                          <div className="flex justify-between text-sm">
                            <span className="font-bold text-slate-800">Total a Pagar</span>
                            <span className="text-lg font-bold text-blue-700">{formatCurrency(Number(modal.data.saldoIBS) + Number(modal.data.saldoCBS))}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800">
                      <p className="font-medium">💰 A guia será gerada com código de barras para pagamento via DARF/PIX.</p>
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
                <button
                  onClick={() => setModal({ type: null, data: {} })}
                  className="px-4 py-2.5 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={
                    modal.type === "solicitar" ? handleSolicitar :
                    modal.type === "transmitir" ? handleTransmitir :
                    handleGerarGuia
                  }
                  disabled={!!loading}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-colors ${
                    modal.type === "solicitar" ? "bg-green-700 hover:bg-green-800" :
                    modal.type === "transmitir" ? "bg-indigo-600 hover:bg-indigo-700" :
                    "bg-blue-600 hover:bg-blue-700"
                  } disabled:opacity-50`}
                >
                  {loading === modal.type ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processando...
                    </>
                  ) : modal.type === "solicitar" ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Solicitar Apuração
                    </>
                  ) : modal.type === "transmitir" ? (
                    <>
                      <Send className="w-4 h-4" />
                      Transmitir Apuração
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      Gerar Guia
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Row 1 — Title + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Apuração Assistida
            </h1>
            <p className="text-sm text-slate-500">
              Acompanhamento de débitos, créditos e guias IBS/CBS
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="month"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-4 py-2 bg-white rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              onClick={() => setModal({ type: "solicitar", data: {} })}
              className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Solicitar Apuração
            </button>
          </div>
        </div>

        {/* Row 2 — KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <div key={card.label} className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 rounded-lg ${card.iconBg}`}>
                  <card.icon className={`w-4 h-4 ${card.color}`} />
                </div>
                <p className="text-sm text-slate-500">{card.label}</p>
              </div>
              <p className={`text-xl font-bold ${card.color}`}>{formatCurrency(card.value)}</p>
            </div>
          ))}
        </div>

        {/* Row 3 — Periods Table (2/3) + Webhook Timeline (1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Periods Table */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 uppercase text-xs">
                    <th className="px-4 py-3 text-left font-medium">Período</th>
                    <th className="px-4 py-3 text-right font-medium">Débitos IBS</th>
                    <th className="px-4 py-3 text-right font-medium">Créditos IBS</th>
                    <th className="px-4 py-3 text-right font-medium">Saldo IBS</th>
                    <th className="px-4 py-3 text-right font-medium">Pagamentos</th>
                    <th className="px-4 py-3 text-center font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {apuracaoPeriodos.map((period) => (
                    <Fragment key={period.periodo}>
                      <tr
                        className={`hover:bg-slate-50 cursor-pointer transition-colors ${period.periodo === selectedPeriod ? "bg-green-50/50" : ""}`}
                        onClick={() => setSelectedPeriod(period.periodo)}
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">{formatPeriod(period.periodo)}</td>
                        <td className="px-4 py-3 text-right text-red-600">{formatCurrency(period.totalDebitosIBS)}</td>
                        <td className="px-4 py-3 text-right text-green-600">{formatCurrency(period.totalCreditosIBS)}</td>
                        <td className="px-4 py-3 text-right font-bold text-slate-800">{formatCurrency(period.saldoIBS)}</td>
                        <td className="px-4 py-3 text-right">{period.totalPagamentos > 0 ? formatCurrency(period.totalPagamentos) : "—"}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(period.statusApuracao)}`}>
                            {getStatusLabel(period.statusApuracao)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            {getActionButtons(period).map((btn) => (
                              <button
                                key={btn.label}
                                onClick={btn.onClick}
                                disabled={btn.disabled}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-white transition-colors ${btn.color} ${btn.disabled ? "!cursor-not-allowed opacity-60" : ""}`}
                              >
                                <btn.icon className="w-3 h-3" />
                                {btn.label}
                              </button>
                            ))}
                            <button
                              onClick={(e) => { e.stopPropagation(); setExpandedPeriod(expandedPeriod === period.periodo ? null : period.periodo); }}
                              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                            >
                              {expandedPeriod === period.periodo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedPeriod === period.periodo && (
                        <tr>
                          <td colSpan={8} className="bg-slate-50 px-8 py-4">
                            <p className="text-xs text-slate-500 mb-3 font-medium uppercase">Detalhamento — {formatPeriod(period.periodo)}</p>
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-slate-500">
                                  <th className="text-left pb-2">Tipo</th>
                                  <th className="text-left pb-2">Documento</th>
                                  <th className="text-left pb-2">NCM</th>
                                  <th className="text-left pb-2">Contraparte</th>
                                  <th className="text-right pb-2">Valor Op.</th>
                                  <th className="text-right pb-2">IBS</th>
                                  <th className="text-right pb-2">CBS</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {apuracaoDetalhes.filter((d) => d.periodo === period.periodo).map((item) => (
                                  <tr key={item.id}>
                                    <td className="py-2"><span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${tipoColor[item.tipo]}`}>{tipoLabel[item.tipo]}</span></td>
                                    <td className="py-2 font-medium text-slate-700">{item.documento}</td>
                                    <td className="py-2 font-mono">{item.ncm || "—"}</td>
                                    <td className="py-2"><p className="text-slate-600">{item.nomeContraparte}</p><p className="text-slate-400">{item.cnpjContraparte}</p></td>
                                    <td className="py-2 text-right">{formatCurrency(item.valorOperacao)}</td>
                                    <td className="py-2 text-right">{formatCurrency(item.valorIBS)}</td>
                                    <td className="py-2 text-right">{formatCurrency(item.valorCBS)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Webhook Timeline */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-700 mb-4">📡 Eventos Recentes</h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {localEvents.map((event) => (
                <div key={event.id} className="flex gap-3 text-xs">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${statusTimelineColor[event.status]}`} />
                    <div className="w-px flex-1 bg-slate-200 mt-1" />
                  </div>
                  <div className="pb-2">
                    <p className="text-slate-700 font-medium">{event.descricao}</p>
                    <p className="text-slate-400 mt-0.5">{formatDate(event.data)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 4 — Detailed Breakdown */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Detalhamento por Item</h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Buscar por documento, CNPJ, NCM..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <select value={tipoFilter} onChange={(e) => setTipoFilter(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-lg text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500">
              <option value="todos">Todos os Tipos</option>
              <option value="debito">Débitos</option>
              <option value="credito">Créditos</option>
              <option value="pagamento">Pagamentos</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition-colors">
              <CheckSquare className="w-4 h-4" /> Conciliar
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
              <FileText className="w-4 h-4" /> Gerar Guia
            </button>
          </div>
          <div className="flex gap-6 mb-4 px-1 text-xs text-slate-500">
            <span>Débitos: <strong className="text-red-600">{formatCurrency(detailTotals.debitos)}</strong></span>
            <span>Créditos: <strong className="text-green-600">{formatCurrency(detailTotals.creditos)}</strong></span>
            <span>Pagamentos: <strong className="text-blue-600">{formatCurrency(detailTotals.pagamentos)}</strong></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase text-xs">
                  <th className="px-4 py-3 text-left font-medium">Tipo</th>
                  <th className="px-4 py-3 text-left font-medium">Documento</th>
                  <th className="px-4 py-3 text-left font-medium">Contraparte</th>
                  <th className="px-4 py-3 text-left font-medium">NCM</th>
                  <th className="px-4 py-3 text-right font-medium">Valor Op.</th>
                  <th className="px-4 py-3 text-right font-medium">Aliq. IBS</th>
                  <th className="px-4 py-3 text-right font-medium">Valor IBS</th>
                  <th className="px-4 py-3 text-right font-medium">Aliq. CBS</th>
                  <th className="px-4 py-3 text-right font-medium">Valor CBS</th>
                  <th className="px-4 py-3 text-center font-medium">Data</th>
                  <th className="px-4 py-3 text-center font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDetalhes.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${tipoColor[item.tipo]}`}>{tipoLabel[item.tipo]}</span></td>
                    <td className="px-4 py-3 font-medium text-slate-800">{item.documento}</td>
                    <td className="px-4 py-3"><p className="font-medium text-slate-700">{item.nomeContraparte}</p><p className="text-xs text-slate-400">{item.cnpjContraparte}</p></td>
                    <td className="px-4 py-3">{item.ncm ? <><p className="font-mono text-xs">{item.ncm}</p><p className="text-xs text-slate-400 truncate max-w-[120px]">{item.descricaoNCM}</p></> : <span className="text-slate-400">—</span>}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(item.valorOperacao)}</td>
                    <td className="px-4 py-3 text-right">{item.aliquotaIBS > 0 ? `${item.aliquotaIBS}%` : "—"}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(item.valorIBS)}</td>
                    <td className="px-4 py-3 text-right">{item.aliquotaCBS > 0 ? `${item.aliquotaCBS}%` : "—"}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(item.valorCBS)}</td>
                    <td className="px-4 py-3 text-center text-slate-500">{formatDate(item.dataReferencia)}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="p-1.5 text-slate-400 hover:text-green-700 hover:bg-green-50 rounded transition-colors" title="Ver detalhes"><Eye className="w-4 h-4" /></button>
                        <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Download"><Download className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredDetalhes.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <p className="text-lg">Nenhum item encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros de busca</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
