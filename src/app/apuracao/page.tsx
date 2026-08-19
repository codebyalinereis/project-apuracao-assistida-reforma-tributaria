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
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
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
  Loader2,
  AlertTriangle,
  Copy,
  Clock,
  Radio,
  Upload,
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

// ── Page ──────────────────────────────────────────────────────────────────

export default function ApuracaoPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("2025-11");
  const [tipoFilter, setTipoFilter] = useState<string>("todos");
  const [search, setSearch] = useState("");
  const [expandedPeriod, setExpandedPeriod] = useState<string | null>(null);

  // Transmission state
  const [loading, setLoading] = useState<string | null>(null);
  const [modalType, setModalType] = useState<"solicitar" | "transmitir" | "guia" | null>(null);
  const [modalData, setModalData] = useState<Record<string, unknown>>({});
  const [guiaResult, setGuiaResult] = useState<Record<string, unknown> | null>(null);

  // Local events timeline
  const [localEvents, setLocalEvents] = useState(initialEvents);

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

  const closeModal = useCallback(() => {
    setModalType(null);
    setModalData({});
  }, []);

  const openModal = useCallback((type: "solicitar" | "transmitir" | "guia", data: Record<string, unknown> = {}) => {
    setModalType(type);
    setModalData(data);
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────

  const handleSolicitar = async () => {
    setLoading("solicitar");
    try {
      const res = await fetch("/api/v1/apuracao/solicitar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(modalData),
      });
      const data = await res.json();
      if (data.ok) {
        toast.success(`Apuração solicitada! Tiquete: ${data.tiquete}`);
        addEvent("solicitacao", `Apuração solicitada — tiquete ${data.tiquete}`, "pendente");
        closeModal();
      } else {
        toast.error(data.error || "Erro ao solicitar");
      }
    } catch {
      toast.error("Erro de conexão com o servidor");
    } finally {
      setLoading(null);
    }
  };

  const handleTransmitir = async () => {
    const periodo = String(modalData.periodo);
    setLoading("transmitir");
    try {
      const res = await fetch(`/api/v1/apuracao/${periodo}/transmitir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.ok) {
        toast.success("Apuração transmitida com sucesso!");
        addEvent("transmissao", `Apuração ${formatPeriod(periodo)} transmitida — aguardando confirmação`, "pendente");
        closeModal();
      } else {
        toast.error(data.error || "Erro ao transmitir");
      }
    } catch {
      toast.error("Erro de conexão com o servidor");
    } finally {
      setLoading(null);
    }
  };

  const handleGerarGuia = async () => {
    const periodo = String(modalData.periodo);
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
        toast.success(`Guia ${data.guia} gerada com sucesso!`);
        addEvent("guia", `Guia de pagamento ${data.guia} gerada — vencimento ${data.vencimento}`, "sucesso");
        closeModal();
      } else {
        toast.error(data.error || "Erro ao gerar guia");
      }
    } catch {
      toast.error("Erro de conexão com o servidor");
    } finally {
      setLoading(null);
    }
  };

  // ── KPI cards ──────────────────────────────────────────────────────────

  const currentPeriod = useMemo(
    () => apuracaoPeriodos.find((p) => p.periodo === selectedPeriod) ?? apuracaoPeriodos[0],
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

  const getActionButtons = (period: (typeof apuracaoPeriodos)[0]) => {
    const status = period.statusApuracao;
    const btns: { label: string; icon: React.ElementType; variant: "default" | "secondary" | "outline" | "destructive"; onClick: () => void; disabled?: boolean; className?: string }[] = [];

    if (status === "recebida" || status === "conciliada") {
      btns.push({ label: "Transmitir", icon: Send, variant: "default", onClick: () => openModal("transmitir", { ...period }) });
    }
    if (status === "recebida" || status === "conciliada" || status === "transmitida") {
      btns.push({ label: "Gerar Guia", icon: FileText, variant: "default", className: "bg-blue-600 hover:bg-blue-700", onClick: () => openModal("guia", { ...period }) });
    }
    if (status === "em_processamento" || status === "transmitida") {
      btns.push({
        label: status === "em_processamento" ? "Aguardando..." : "Aguardando confirmação",
        icon: Clock, variant: "secondary", onClick: () => {}, disabled: true,
      });
    }
    if (status === "erro") {
      btns.push({ label: "Retificar", icon: AlertTriangle, variant: "destructive", onClick: () => toast.info("Funcionalidade de retificação em desenvolvimento") });
    }
    if (status === "paga") {
      btns.push({ label: "Ver Guia", icon: FileText, variant: "default", className: "bg-blue-600 hover:bg-blue-700", onClick: () => toast.info("Visualização de guias em desenvolvimento") });
    }
    return btns;
  };

  const today = new Date();
  const defaultPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

  const isModalLoading = !!loading && loading === modalType;

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* ── Dialog: Solicitar Apuração ── */}
        <Dialog open={modalType === "solicitar"} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Solicitar Apuração</DialogTitle>
              <DialogDescription>Preencha os dados para solicitar o cálculo de débitos e créditos.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">CNPJ</label>
                <Input type="text" defaultValue="11222333000181" className="font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Período de Apuração</label>
                <Input type="month" defaultValue={defaultPeriod} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Descrição (opcional)</label>
                <Input type="text" placeholder="Ex: Apuração mensal de Janeiro/2026" />
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                <p className="font-medium flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Isto solicitará o cálculo de débitos e créditos à Receita Federal.</p>
                <p className="mt-1">O resultado será entregue via webhook e aparecerá na tabela de períodos.</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>Cancelar</Button>
              <Button onClick={handleSolicitar} disabled={isModalLoading}>
                {isModalLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processando...</> : <><RefreshCw className="w-4 h-4 mr-2" /> Solicitar Apuração</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ── Dialog: Confirmar Transmissão ── */}
        <Dialog open={modalType === "transmitir"} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Confirmar Transmissão</DialogTitle>
              <DialogDescription>Revise os valores antes de transmitir à Receita Federal.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Período</span>
                  <span className="font-bold text-foreground">{formatPeriod(String(modalData.periodo))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Débitos IBS</span>
                  <span className="font-bold text-red-600">{formatCurrency(Number(modalData.totalDebitosIBS))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Créditos IBS</span>
                  <span className="font-bold text-green-600">{formatCurrency(Number(modalData.totalCreditosIBS))}</span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-foreground">Saldo a Pagar (IBS)</span>
                    <span className="font-bold text-amber-600">{formatCurrency(Number(modalData.saldoIBS))}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-muted-foreground">Saldo a Pagar (CBS)</span>
                    <span className="font-bold text-amber-600">{formatCurrency(Number(modalData.saldoCBS))}</span>
                  </div>
                </div>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-xs text-indigo-800">
                <p className="font-medium flex items-center gap-1.5"><Upload className="w-3.5 h-3.5" /> Ao transmitir, você confirma os valores calculados e envia a apuração para a Receita Federal.</p>
                <p className="mt-1">O resultado será processado e confirmado via webhook.</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>Cancelar</Button>
              <Button onClick={handleTransmitir} disabled={isModalLoading} className="bg-indigo-600 hover:bg-indigo-700">
                {isModalLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processando...</> : <><Send className="w-4 h-4 mr-2" /> Transmitir Apuração</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ── Dialog: Gerar Guia ── */}
        <Dialog open={modalType === "guia"} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Gerar Guia de Pagamento</DialogTitle>
              <DialogDescription>{guiaResult ? "Guia gerada com sucesso" : "Confirme os valores para gerar a guia"}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              {guiaResult ? (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-blue-600 uppercase font-medium">Guia de Pagamento</p>
                      <p className="text-xl font-bold text-blue-900 font-mono">{String(guiaResult.guia)}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-100" onClick={() => navigator.clipboard.writeText(String(guiaResult.linhaDigitavel))} title="Copiar linha digitável">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-white rounded-lg p-3 border border-blue-100">
                      <p className="text-xs text-muted-foreground">Período</p>
                      <p className="font-medium">{formatPeriod(String(guiaResult.periodo))}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-blue-100">
                      <p className="text-xs text-muted-foreground">Vencimento</p>
                      <p className="font-medium">{String(guiaResult.vencimento)}</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-blue-100">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Valor IBS</span><span className="font-bold">{formatCurrency(Number(guiaResult.valorIBS))}</span></div>
                    <div className="flex justify-between text-sm mt-1"><span className="text-muted-foreground">Valor CBS</span><span className="font-bold">{formatCurrency(Number(guiaResult.valorCBS))}</span></div>
                    <div className="border-t border-border mt-2 pt-2">
                      <div className="flex justify-between text-sm"><span className="font-bold text-foreground">Valor Total</span><span className="text-lg font-bold text-blue-700">{formatCurrency(Number(guiaResult.valorTotal))}</span></div>
                    </div>
                  </div>
                  <div className="bg-slate-100 rounded-lg p-3 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase">Linha Digitável</p>
                    <p className="font-mono text-lg tracking-wider text-foreground mt-1">{String(guiaResult.linhaDigitavel)}</p>
                  </div>
                </div>
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Período</span><span className="font-bold text-foreground">{formatPeriod(String(modalData.periodo))}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Saldo IBS</span><span className="font-bold text-red-600">{formatCurrency(Number(modalData.saldoIBS))}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Saldo CBS</span><span className="font-bold text-red-600">{formatCurrency(Number(modalData.saldoCBS))}</span></div>
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between text-sm"><span className="font-bold text-foreground">Total a Pagar</span><span className="text-lg font-bold text-blue-700">{formatCurrency(Number(modalData.saldoIBS) + Number(modalData.saldoCBS))}</span></div>
                  </div>
                </div>
              )}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800">
                <p className="font-medium flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" /> A guia será gerada com código de barras para pagamento via DARF/PIX.</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>Fechar</Button>
              {!guiaResult && (
                <Button onClick={handleGerarGuia} disabled={isModalLoading} className="bg-blue-600 hover:bg-blue-700">
                  {isModalLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processando...</> : <><FileText className="w-4 h-4 mr-2" /> Gerar Guia</>}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Row 1 — Title + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Apuração Assistida</h1>
            <p className="text-sm text-muted-foreground">Acompanhamento de débitos, créditos e guias IBS/CBS</p>
          </div>
          <div className="flex items-center gap-3">
            <Input
              type="month"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-auto"
            />
            <Button onClick={() => openModal("solicitar")}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Solicitar Apuração
            </Button>
          </div>
        </div>

        {/* Row 2 — KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-children">
          {kpiCards.map((card) => (
            <div key={card.label} className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border">
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 rounded-lg ${card.iconBg}`}><card.icon className={`w-4 h-4 ${card.color}`} /></div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </div>
              <p className={`text-xl font-bold ${card.color}`}>{formatCurrency(card.value)}</p>
            </div>
          ))}
        </div>

        {/* Row 3 — Periods Table (2/3) + Webhook Timeline (1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Periods Table */}
          <div className="lg:col-span-2 bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-left">Período</TableHead>
                  <TableHead className="text-right">Débitos IBS</TableHead>
                  <TableHead className="text-right">Créditos IBS</TableHead>
                  <TableHead className="text-right">Saldo IBS</TableHead>
                  <TableHead className="text-right">Pagamentos</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-left">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apuracaoPeriodos.map((period) => (
                  <Fragment key={period.periodo}>
                    <TableRow
                      className={`cursor-pointer ${period.periodo === selectedPeriod ? "bg-green-50/50" : ""}`}
                      onClick={() => setSelectedPeriod(period.periodo)}
                    >
                      <TableCell className="font-medium text-foreground">{formatPeriod(period.periodo)}</TableCell>
                      <TableCell className="text-right text-red-600">{formatCurrency(period.totalDebitosIBS)}</TableCell>
                      <TableCell className="text-right text-green-600">{formatCurrency(period.totalCreditosIBS)}</TableCell>
                      <TableCell className="text-right font-bold text-foreground">{formatCurrency(period.saldoIBS)}</TableCell>
                      <TableCell className="text-right">{period.totalPagamentos > 0 ? formatCurrency(period.totalPagamentos) : "—"}</TableCell>
                      <TableCell className="text-center"><StatusBadge status={period.statusApuracao} /></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {getActionButtons(period).map((btn) => (
                            <Button key={btn.label} variant={btn.variant} size="sm" onClick={btn.onClick} disabled={btn.disabled} className={btn.className}>
                              <btn.icon className="w-3 h-3 mr-1" />{btn.label}
                            </Button>
                          ))}
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setExpandedPeriod(expandedPeriod === period.periodo ? null : period.periodo); }}>
                            {expandedPeriod === period.periodo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {expandedPeriod === period.periodo && (
                      <TableRow>
                        <TableCell colSpan={8} className="bg-slate-50 px-8 py-4">
                          <p className="text-xs text-muted-foreground mb-3 font-medium uppercase">Detalhamento — {formatPeriod(period.periodo)}</p>
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-muted-foreground">
                                <th className="text-left pb-2">Tipo</th>
                                <th className="text-left pb-2">Documento</th>
                                <th className="text-left pb-2">NCM</th>
                                <th className="text-left pb-2">Contraparte</th>
                                <th className="text-right pb-2">Valor Op.</th>
                                <th className="text-right pb-2">IBS</th>
                                <th className="text-right pb-2">CBS</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {apuracaoDetalhes.filter((d) => d.periodo === period.periodo).map((item) => (
                                <tr key={item.id}>
                                  <td className="py-2"><Badge variant="secondary" className={tipoColor[item.tipo]}>{tipoLabel[item.tipo]}</Badge></td>
                                  <td className="py-2 font-medium text-foreground">{item.documento}</td>
                                  <td className="py-2 font-mono">{item.ncm || "—"}</td>
                                  <td className="py-2"><p className="text-foreground">{item.nomeContraparte}</p><p className="text-muted-foreground">{item.cnpjContraparte}</p></td>
                                  <td className="py-2 text-right">{formatCurrency(item.valorOperacao)}</td>
                                  <td className="py-2 text-right">{formatCurrency(item.valorIBS)}</td>
                                  <td className="py-2 text-right">{formatCurrency(item.valorCBS)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Webhook Timeline */}
          <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border p-4">
            <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-1.5"><Radio className="w-4 h-4 text-primary" /> Eventos Recentes</h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {localEvents.map((event) => (
                <div key={event.id} className="flex gap-3 text-xs animate-slide-up">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${statusTimelineColor[event.status]}`} />
                    <div className="w-px flex-1 bg-border mt-1" />
                  </div>
                  <div className="pb-2">
                    <p className="text-foreground font-medium">{event.descricao}</p>
                    <p className="text-muted-foreground mt-0.5">{formatDate(event.data)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 4 — Detailed Breakdown */}
        <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border p-4">
          <h2 className="text-lg font-bold text-foreground mb-4">Detalhamento por Item</h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input type="text" placeholder="Buscar por documento, CNPJ, NCM..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Select value={tipoFilter} onValueChange={(v) => v && setTipoFilter(v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os Tipos</SelectItem>
                <SelectItem value="debito">Débitos</SelectItem>
                <SelectItem value="credito">Créditos</SelectItem>
                <SelectItem value="pagamento">Pagamentos</SelectItem>
              </SelectContent>
            </Select>
            <Button><CheckSquare className="w-4 h-4 mr-2" /> Conciliar</Button>
            <Button variant="outline"><FileText className="w-4 h-4 mr-2" /> Gerar Guia</Button>
          </div>
          <div className="flex gap-6 mb-4 px-1 text-xs text-muted-foreground">
            <span>Débitos: <strong className="text-red-600">{formatCurrency(detailTotals.debitos)}</strong></span>
            <span>Créditos: <strong className="text-green-600">{formatCurrency(detailTotals.creditos)}</strong></span>
            <span>Pagamentos: <strong className="text-blue-600">{formatCurrency(detailTotals.pagamentos)}</strong></span>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-left">Tipo</TableHead>
                <TableHead className="text-left">Documento</TableHead>
                <TableHead className="text-left">Contraparte</TableHead>
                <TableHead className="text-left">NCM</TableHead>
                <TableHead className="text-right">Valor Op.</TableHead>
                <TableHead className="text-right">Aliq. IBS</TableHead>
                <TableHead className="text-right">Valor IBS</TableHead>
                <TableHead className="text-right">Aliq. CBS</TableHead>
                <TableHead className="text-right">Valor CBS</TableHead>
                <TableHead className="text-center">Data</TableHead>
                <TableHead className="text-center">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDetalhes.map((item) => (
                <TableRow key={item.id}>
                  <TableCell><Badge variant="secondary" className={tipoColor[item.tipo]}>{tipoLabel[item.tipo]}</Badge></TableCell>
                  <TableCell className="font-medium text-foreground">{item.documento}</TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{item.nomeContraparte}</p>
                    <p className="text-xs text-muted-foreground">{item.cnpjContraparte}</p>
                  </TableCell>
                  <TableCell>
                    {item.ncm ? <><p className="font-mono text-xs">{item.ncm}</p><p className="text-xs text-muted-foreground truncate max-w-[120px]">{item.descricaoNCM}</p></> : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.valorOperacao)}</TableCell>
                  <TableCell className="text-right">{item.aliquotaIBS > 0 ? `${item.aliquotaIBS}%` : "—"}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.valorIBS)}</TableCell>
                  <TableCell className="text-right">{item.aliquotaCBS > 0 ? `${item.aliquotaCBS}%` : "—"}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.valorCBS)}</TableCell>
                  <TableCell className="text-center text-muted-foreground">{formatDate(item.dataReferencia)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-green-700 hover:bg-green-50" title="Ver detalhes"><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-blue-600 hover:bg-blue-50" title="Download"><Download className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredDetalhes.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg">Nenhum item encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros de busca</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
