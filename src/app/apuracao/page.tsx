"use client";
import { useState, useMemo, useCallback, Fragment, useEffect, useRef } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { apuracaoPeriodos as mockPeriodos, apuracaoDetalhes as mockDetalhes, webhookEvents as initialEvents } from "@/lib/mock-data";
import { importarXmls, fetchApuracao } from "@/lib/api";
import type { ApuracaoResumo, ApuracaoPeriod, ApuracaoItem, ImportacaoResumo, DivergenciaApuracao } from "@/types";
import {
  formatCurrency,
  formatDate,
  formatPeriod,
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
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Search, RefreshCw, FileText, ChevronDown, ChevronUp,
  ArrowRight, ArrowDownLeft, AlertCircle, Wallet, X,
  Loader2, AlertTriangle, Copy, Radio, Upload, FileUp,
  CheckCircle2, Sparkles, FileWarning, Database,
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

const origemInfo: Record<string, { label: string; className: string; titulo: string }> = {
  local: { label: "Motor local", className: "bg-green-100 text-green-800 border-green-200", titulo: "Apuração calculada localmente a partir dos XMLs importados" },
  gov: { label: "API Governo", className: "bg-blue-100 text-blue-800 border-blue-200", titulo: "Dados vindos da API oficial da Receita Federal" },
  importada: { label: "Importada", className: "bg-purple-100 text-purple-800 border-purple-200", titulo: "Resultado importado de fonte externa" },
  mock: { label: "Demonstração", className: "bg-yellow-100 text-yellow-800 border-yellow-200", titulo: "Dados fictícios — backend indisponível ou em modo mock" },
};

interface EventoLocal {
  id: string;
  tipo: string;
  descricao: string;
  data: string;
  status: string;
}

// ── Page ──────────────────────────────────────────────────────────────

export default function ApuracaoPage() {
  // ── Dados (backend real, com fallback mock) ──
  const [resumo, setResumo] = useState<ApuracaoResumo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const [tipoFilter, setTipoFilter] = useState<string>("todos");
  const [search, setSearch] = useState("");
  const [expandedPeriod, setExpandedPeriod] = useState<string | null>(null);
  const [localEvents, setLocalEvents] = useState<EventoLocal[]>(initialEvents);

  // ── Upload ──
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [dragAtivo, setDragAtivo] = useState(false);
  const [importando, setImportando] = useState(false);
  const [resultadoImportacao, setResultadoImportacao] = useState<ImportacaoResumo | null>(null);
  const inputArquivoRef = useRef<HTMLInputElement>(null);

  // ── Modais / ações ──
  const [loading, setLoading] = useState<string | null>(null);
  const [modalType, setModalType] = useState<"solicitar" | "transmitir" | "guia" | null>(null);
  const [modalData, setModalData] = useState<Record<string, unknown>>({});
  const [guiaResult, setGuiaResult] = useState<Record<string, unknown> | null>(null);
  const [solicitForm, setSolicitForm] = useState({ cnpj: "", periodo: "", descricao: "" });

  const addEvent = useCallback((tipo: string, descricao: string, status: string) => {
    setLocalEvents((prev) => [{ id: `LOC-${Date.now()}`, tipo, descricao, data: new Date().toISOString(), status }, ...prev]);
  }, []);

  const closeModal = useCallback(() => { setModalType(null); setModalData({}); setGuiaResult(null); }, []);
  const openModal = useCallback((type: "solicitar" | "transmitir" | "guia", data: Record<string, unknown> = {}) => {
    setGuiaResult(null);
    setModalData(data);
    setModalType(type);
    if (type === "solicitar") {
      const hoje = new Date();
      const sugerido = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
      setSolicitForm((f) => ({ ...f, periodo: f.periodo || sugerido }));
    }
  }, []);

  // ── Carregar dados do backend ─────────────────────────────────────────

  const carregar = useCallback(async (periodoDestaque?: string) => {
    setCarregando(true);
    try {
      const data = await fetchApuracao();
      setResumo(data);
      if (periodoDestaque) setSelectedPeriod(periodoDestaque);
      else if (data.periodos.length > 0) {
        setSelectedPeriod((atual) => (atual && data.periodos.some((p) => p.periodo === atual) ? atual : data.periodos[0].periodo));
      }
    } catch {
      toast.warning("Backend indisponível — exibindo dados de demonstração");
      setResumo({
        periodos: mockPeriodos as unknown as ApuracaoPeriod[],
        detalhes: mockDetalhes as unknown as ApuracaoItem[],
        divergencias: [],
        origem: "mock",
        aviso: "Não foi possível conectar ao backend (porta 8001). Exibindo dados fictícios.",
      });
      setSelectedPeriod((atual) => atual || mockPeriodos[0]?.periodo || "");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { void carregar(); }, [carregar]);

  // ── POST helper (traduz erros FastAPI em mensagens claras) ────────────

  const postJSON = async (url: string, body?: unknown) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.error || `Erro ${res.status}`);
    return data;
  };

  // ── Actions ────────────────────────────────────────────────────────────

  const handleSolicitar = async () => {
    if (!solicitForm.periodo) { toast.error("Informe o período de apuração (AAAA-MM)"); return; }
    setLoading("solicitar");
    try {
      const data = await postJSON("/api/v1/apuracao/solicitar", solicitForm);
      toast.success(`Apuração solicitada! Tiquete: ${data.tiquete}`);
      addEvent("solicitacao", `Apuração ${formatPeriod(solicitForm.periodo)} solicitada — tiquete ${data.tiquete}`, "pendente");
      closeModal();
      await carregar(solicitForm.periodo);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao solicitar apuração");
    } finally { setLoading(null); }
  };

  const handleTransmitir = async () => {
    const periodo = String(modalData.periodo);
    setLoading("transmitir");
    try {
      await postJSON(`/api/v1/apuracao/${periodo}/transmitir`);
      toast.success(`Apuração ${formatPeriod(periodo)} transmitida com sucesso!`);
      addEvent("transmissao", `Apuração ${formatPeriod(periodo)} transmitida`, "sucesso");
      closeModal();
      await carregar(periodo);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao transmitir");
    } finally { setLoading(null); }
  };

  const handleGerarGuia = async () => {
    const periodo = String(modalData.periodo);
    setLoading("guia");
    try {
      const data = await postJSON(`/api/v1/apuracao/${periodo}/gerar-guia`);
      setGuiaResult(data);
      toast.success(`Guia ${data.guia} gerada — total ${formatCurrency(Number(data.valorTotal))}`);
      addEvent("guia", `Guia ${data.guia} gerada — vencimento ${data.vencimento}`, "sucesso");
      await carregar(periodo);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao gerar guia";
      if (msg.includes("saldo credor")) {
        toast.warning(msg, { duration: 8000 });
        closeModal();
      } else {
        toast.error(msg);
      }
    } finally { setLoading(null); }
  };

  // ── Upload de XMLs ─────────────────────────────────────────────────────

  const adicionarArquivos = (novos: FileList | null) => {
    if (!novos) return;
    const validos = Array.from(novos).filter((f) => /\.(xml|zip)$/i.test(f.name));
    const rejeitados = Array.from(novos).length - validos.length;
    if (rejeitados > 0) toast.warning(`${rejeitados} arquivo(s) ignorado(s) — só aceitamos .xml ou .zip`);
    if (validos.length) setArquivos((prev) => [...prev, ...validos]);
  };

  const handleImportar = async () => {
    if (!arquivos.length) return;
    setImportando(true);
    try {
      const resumoImport = await importarXmls(arquivos);
      setResultadoImportacao(resumoImport);
      if (resumoImport.documentosImportados > 0) {
        toast.success(
          `${resumoImport.documentosImportados} nota(s) importada(s) — ${resumoImport.itensImportados} itens prontos para apuração`
        );
      }
      if (resumoImport.documentosDuplicados > 0) {
        toast.info(`${resumoImport.documentosDuplicados} nota(s) já existente(s) — ignorada(s) automaticamente`);
      }
      if (resumoImport.erros.length > 0) {
        toast.warning(`${resumoImport.erros.length} arquivo(s) com problema — veja os detalhes abaixo`, { duration: 6000 });
      }
      setArquivos([]);
      addEvent("importacao", `${resumoImport.documentosImportados} XML(s) importado(s) — competências: ${resumoImport.competencias.join(", ") || "—"}`, resumoImport.erros.length ? "pendente" : "sucesso");
      await carregar(resumoImport.competencias[0]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao importar XMLs");
    } finally { setImportando(false); }
  };

  // ── Data derivada ──────────────────────────────────────────────────────

  const periodos = resumo?.periodos ?? [];
  const detalhes = resumo?.detalhes ?? [];
  const divergencias = resumo?.divergencias ?? [];
  const origem = resumo?.origem ?? "mock";
  const usandoMock = origem === "mock";
  const infoOrigem = origemInfo[origem] ?? origemInfo.mock;

  const currentPeriod = useMemo(
    () => periodos.find((p) => p.periodo === selectedPeriod),
    [periodos, selectedPeriod]
  );

  const filteredDetalhes = useMemo(() => {
    return detalhes.filter((d) => {
      const matchPeriodo = !selectedPeriod || d.periodo === selectedPeriod;
      const matchSearch = search === "" ||
        d.documento.toLowerCase().includes(search.toLowerCase()) ||
        d.nomeContraparte.toLowerCase().includes(search.toLowerCase()) ||
        d.cnpjContraparte.includes(search) ||
        d.ncm.includes(search);
      const matchTipo = tipoFilter === "todos" || d.tipo === tipoFilter;
      return matchPeriodo && matchSearch && matchTipo;
    });
  }, [detalhes, selectedPeriod, search, tipoFilter]);

  const kpiCards = [
    { label: "Débitos CBS", value: currentPeriod?.totalDebitosCBS ?? 0, color: "text-red-600", icon: ArrowRight },
    { label: "Créditos CBS", value: currentPeriod?.totalCreditosCBS ?? 0, color: "text-green-600", icon: ArrowDownLeft },
    { label: "Saldo CBS", value: currentPeriod?.saldoCBS ?? 0, color: "text-amber-600", icon: AlertCircle },
    { label: "Saldo IBS", value: currentPeriod?.saldoIBS ?? 0, color: "text-blue-600", icon: Wallet },
  ];

  const getActionButtons = (period: ApuracaoPeriod) => {
    const status = period.statusApuracao;
    const btns: { label: string; icon: React.ElementType; variant: "default" | "secondary" | "outline" | "destructive"; onClick: () => void; disabled?: boolean; className?: string }[] = [];
    if (status === "recebida" || status === "conciliada") btns.push({ label: "Transmitir", icon: FileUp, variant: "default", onClick: () => openModal("transmitir", { ...period }) });
    if (status === "recebida" || status === "conciliada" || status === "transmitida") btns.push({ label: "Gerar Guia", icon: FileText, variant: "default", className: "bg-blue-600 hover:bg-blue-700", onClick: () => openModal("guia", { ...period }) });
    if (status === "em_processamento") btns.push({ label: "Aguardando...", icon: RefreshCw, variant: "secondary", onClick: () => {}, disabled: true });
    if (status === "paga") btns.push({ label: "Ver Guia", icon: FileText, variant: "default", className: "bg-blue-600 hover:bg-blue-700", onClick: () => toast.info("Visualização de guias emitidas em desenvolvimento") });
    if (status === "erro") btns.push({ label: "Retificar", icon: AlertTriangle, variant: "destructive", onClick: () => toast.info("Funcionalidade de retificação em desenvolvimento") });
    return btns;
  };

  const formatBytes = (bytes: number) =>
    bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const isModalLoading = !!loading && loading === modalType;

  // ── Render ──────────────────────────────────────────────────────────

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* ═══ DIALOGS ═══ */}

        {/* Solicitar Apuração */}
        <Dialog open={modalType === "solicitar"} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Solicitar Apuração</DialogTitle><DialogDescription>Registra a competência no workflow e calcula débitos e créditos de CBS/IBS a partir dos documentos importados.</DialogDescription></DialogHeader>
            <div className="space-y-4 py-2">
              <div><label className="block text-sm font-medium text-foreground mb-1">CNPJ (opcional)</label><Input type="text" placeholder="Vazio = usa a empresa dos XMLs importados" value={solicitForm.cnpj} onChange={(e) => setSolicitForm((f) => ({ ...f, cnpj: e.target.value }))} className="font-mono" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Período de Apuração</label><Input type="month" value={solicitForm.periodo} onChange={(e) => setSolicitForm((f) => ({ ...f, periodo: e.target.value }))} /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Descrição (opcional)</label><Input type="text" placeholder="Ex: Apuração mensal de Março/2026" value={solicitForm.descricao} onChange={(e) => setSolicitForm((f) => ({ ...f, descricao: e.target.value }))} /></div>
              <p className="text-xs text-muted-foreground">Com a fonte <strong>motor local</strong>, a apuração é calculada na hora a partir dos XMLs importados — sem depender da API do governo.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>Cancelar</Button>
              <Button onClick={handleSolicitar} disabled={isModalLoading}>
                {isModalLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processando...</> : <><RefreshCw className="w-4 h-4 mr-2" /> Solicitar Apuração</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Confirmar Transmissão */}
        <Dialog open={modalType === "transmitir"} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Confirmar Transmissão</DialogTitle><DialogDescription>Revise os valores antes de transmitir a apuração.</DialogDescription></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="rounded-xl p-4 space-y-3 border border-border">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Período</span><span className="font-bold text-foreground">{formatPeriod(String(modalData.periodo))}</span></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">CBS</p>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Débitos</span><span className="font-bold text-red-600">{formatCurrency(Number(modalData.totalDebitosCBS))}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Créditos</span><span className="font-bold text-green-600">{formatCurrency(Number(modalData.totalCreditosCBS))}</span></div>
                    <div className="flex justify-between text-sm border-t border-border pt-2"><span className="font-medium text-foreground">Saldo</span><span className="font-bold text-amber-600">{formatCurrency(Number(modalData.saldoCBS))}</span></div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">IBS</p>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Débitos</span><span className="font-medium text-red-600">{formatCurrency(Number(modalData.totalDebitosIBS))}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Créditos</span><span className="font-medium text-green-600">{formatCurrency(Number(modalData.totalCreditosIBS))}</span></div>
                    <div className="flex justify-between text-sm border-t border-border pt-2"><span className="font-medium text-foreground">Saldo</span><span className="font-medium text-amber-600">{formatCurrency(Number(modalData.saldoIBS))}</span></div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Ao transmitir, você confirma os valores calculados para o período.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>Cancelar</Button>
              <Button onClick={handleTransmitir} disabled={isModalLoading} className="bg-indigo-600 hover:bg-indigo-700">
                {isModalLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processando...</> : <><FileUp className="w-4 h-4 mr-2" /> Transmitir Apuração</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Gerar Guia */}
        <Dialog open={modalType === "guia"} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Gerar Guia de Pagamento</DialogTitle><DialogDescription>{guiaResult ? "Guia gerada com sucesso" : "Confirme os valores para gerar a guia"}</DialogDescription></DialogHeader>
            <div className="space-y-4 py-2">
              {guiaResult ? (
                <div className="rounded-xl p-4 space-y-4 border border-border">
                  <div className="flex items-center justify-between">
                    <div><p className="text-xs text-muted-foreground uppercase font-medium">Guia de Pagamento</p><p className="text-xl font-bold text-foreground font-mono">{String(guiaResult.guia)}</p></div>
                    <Button variant="ghost" size="icon" onClick={() => navigator.clipboard.writeText(String(guiaResult.linhaDigitavel))}><Copy className="w-4 h-4" /></Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><p className="text-xs text-muted-foreground">Período</p><p className="font-medium">{formatPeriod(String(guiaResult.periodo))}</p></div>
                    <div><p className="text-xs text-muted-foreground">Vencimento</p><p className="font-medium">{formatDate(String(guiaResult.vencimento))}</p></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Valor IBS</span><span className="font-bold">{formatCurrency(Number(guiaResult.valorIBS))}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Valor CBS</span><span className="font-bold">{formatCurrency(Number(guiaResult.valorCBS))}</span></div>
                    <div className="border-t border-border pt-2"><div className="flex justify-between text-sm"><span className="font-bold text-foreground">Valor Total</span><span className="text-lg font-bold text-foreground">{formatCurrency(Number(guiaResult.valorTotal))}</span></div></div>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-muted-foreground uppercase">Linha Digitável</p>
                    <p className="font-mono text-lg tracking-wider text-foreground mt-1">{String(guiaResult.linhaDigitavel)}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl p-4 space-y-3 border border-border">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Período</span><span className="font-bold text-foreground">{formatPeriod(String(modalData.periodo))}</span></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><p className="text-xs font-semibold text-muted-foreground uppercase">CBS</p><div className="flex justify-between text-sm"><span className="text-muted-foreground">Saldo</span><span className="font-bold text-red-600">{formatCurrency(Number(modalData.saldoCBS))}</span></div></div>
                    <div className="space-y-2"><p className="text-xs font-semibold text-muted-foreground uppercase">IBS</p><div className="flex justify-between text-sm"><span className="text-muted-foreground">Saldo</span><span className="font-bold text-red-600">{formatCurrency(Number(modalData.saldoIBS))}</span></div></div>
                  </div>
                  <div className="border-t border-border pt-3"><div className="flex justify-between text-sm"><span className="font-bold text-foreground">Total a Pagar</span><span className="text-lg font-bold text-foreground">{formatCurrency(Number(modalData.saldoIBS) + Number(modalData.saldoCBS))}</span></div></div>
                </div>
              )}
              <p className="text-xs text-muted-foreground">A guia é gerada com vencimento no dia 20 do mês seguinte à competência.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>{guiaResult ? "Fechar" : "Cancelar"}</Button>
              {!guiaResult && <Button onClick={handleGerarGuia} disabled={isModalLoading} className="bg-blue-600 hover:bg-blue-700">{isModalLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processando...</> : <><FileText className="w-4 h-4 mr-2" /> Gerar Guia</>}</Button>}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ═══ ROW 1 — Title + Actions ═══ */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">Apuração CBS</h1>
              <span title={infoOrigem.titulo + (resumo?.aviso ? ` — ${resumo.aviso}` : "")}
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${infoOrigem.className}`}>
                <Database className="w-3 h-3" /> {infoOrigem.label}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Débitos, créditos e guias de CBS/IBS calculados a partir dos seus XMLs de NF-e</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => void carregar()} disabled={carregando}>
              <RefreshCw className={`w-4 h-4 mr-2 ${carregando ? "animate-spin" : ""}`} /> Atualizar
            </Button>
            <Button onClick={() => openModal("solicitar")}><RefreshCw className="w-4 h-4 mr-2" /> Solicitar Apuração</Button>
          </div>
        </div>

        {usandoMock && resumo?.aviso && (
          <div className="flex items-center gap-2 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {resumo.aviso} Inicie o backend em <code className="mx-1 font-mono text-xs bg-yellow-100 px-1 rounded">http://localhost:8001</code> e clique em Atualizar.
          </div>
        )}

        {/* ═══ ROW 2 — Upload de XMLs ═══ */}
        <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <Upload className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">Importar XMLs de NF-e</h2>
            <span className="text-xs text-muted-foreground hidden sm:inline">— solte aqui arquivos .xml (um ou vários) ou um .zip; a apuração é calculada a partir deles</span>
          </div>
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputArquivoRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && inputArquivoRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragAtivo(true); }}
            onDragLeave={() => setDragAtivo(false)}
            onDrop={(e) => { e.preventDefault(); setDragAtivo(false); adicionarArquivos(e.dataTransfer.files); }}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors ${dragAtivo ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/40"}`}
          >
            <input
              ref={inputArquivoRef}
              type="file"
              multiple
              accept=".xml,.zip"
              className="hidden"
              onChange={(e) => { adicionarArquivos(e.target.files); e.target.value = ""; }}
            />
            <Upload className={`w-8 h-8 mx-auto mb-2 ${dragAtivo ? "text-primary" : "text-muted-foreground"}`} />
            {arquivos.length === 0 ? (
              <>
                <p className="text-sm font-medium text-foreground">Arraste os arquivos aqui ou clique para selecionar</p>
                <p className="text-xs text-muted-foreground mt-1">NF-e de compras e vendas — aceita .xml individual ou lote .zip</p>
              </>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{arquivos.length} arquivo(s) selecionado(s)</p>
                <ul className="text-xs text-muted-foreground space-y-0.5">
                  {arquivos.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="inline-flex items-center gap-1 mx-2">
                      {f.name} <span className="text-[10px]">({formatBytes(f.size)})</span>
                      <button
                        type="button"
                        title="Remover"
                        onClick={(e) => { e.stopPropagation(); setArquivos((prev) => prev.filter((_, idx) => idx !== i)); }}
                        className="text-muted-foreground hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <Button onClick={handleImportar} disabled={!arquivos.length || importando}>
              {importando ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Importando...</> : <><FileUp className="w-4 h-4 mr-2" /> Importar {arquivos.length > 0 ? `(${arquivos.length})` : ""}</>}
            </Button>
            {resultadoImportacao && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {resultadoImportacao.documentosImportados > 0 && (
                  <Badge className="bg-green-100 text-green-800 border-transparent"><CheckCircle2 className="w-3 h-3 mr-1" />{resultadoImportacao.documentosImportados} importada(s)</Badge>
                )}
                {resultadoImportacao.documentosDuplicados > 0 && (
                  <Badge variant="secondary">{resultadoImportacao.documentosDuplicados} duplicada(s) ignorada(s)</Badge>
                )}
                {resultadoImportacao.itensImportados > 0 && (
                  <Badge variant="secondary">{resultadoImportacao.itensImportados} itens</Badge>
                )}
                {resultadoImportacao.erros.length > 0 && (
                  <Badge className="bg-red-100 text-red-800 border-transparent"><FileWarning className="w-3 h-3 mr-1" />{resultadoImportacao.erros.length} com erro</Badge>
                )}
                {resultadoImportacao.competencias.map((c) => (
                  <button key={c} type="button" onClick={() => setSelectedPeriod(c)} title="Ver apuração deste período"
                    className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 font-medium text-blue-800 hover:bg-blue-100">
                    <Sparkles className="w-3 h-3" /> {formatPeriod(c)}
                  </button>
                ))}
              </div>
            )}
          </div>
          {resultadoImportacao && resultadoImportacao.erros.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {resultadoImportacao.erros.map((err, i) => <li key={i}>• {err}</li>)}
            </ul>
          )}
        </div>

        {/* ═══ ROW 3 — KPI Cards ═══ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpiCards.map((card) => (
            <div key={card.label} className="bg-card rounded-lg p-3 border border-card-border">
              <div className="flex items-center gap-1.5 mb-1">
                <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
                <p className="text-xs text-muted-foreground">{card.label}{currentPeriod ? ` — ${formatPeriod(currentPeriod.periodo)}` : ""}</p>
              </div>
              <p className={`text-base font-bold ${card.color}`}>{formatCurrency(card.value)}</p>
            </div>
          ))}
        </div>

        {/* ═══ Divergências (declarado × calculado) ═══ */}
        {divergencias.length > 0 && (
          <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-orange-200 p-4">
            <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-orange-500" /> Divergências CBS declarada × calculada ({divergencias.length})
            </h3>
            <ul className="space-y-1 text-xs">
              {divergencias.map((d: DivergenciaApuracao, i: number) => (
                <li key={i} className="flex flex-wrap items-center gap-2 text-muted-foreground">
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-transparent">{formatPeriod(d.periodo)}</Badge>
                  <span className="font-medium text-foreground">{d.documento}</span>
                  <span>— {d.descricao}</span>
                  <span className="text-orange-700 font-medium">(impacto {formatCurrency(d.impacto)})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ═══ ROW 4 — Periodos + Timeline ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-left">Período</TableHead>
                  <TableHead className="text-right">Débitos CBS</TableHead>
                  <TableHead className="text-right">Créditos CBS</TableHead>
                  <TableHead className="text-right">Saldo CBS</TableHead>
                  <TableHead className="text-left">Status</TableHead>
                  <TableHead className="text-left">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="[&_tr]:hover:bg-transparent">
                {carregando && (
                  <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin inline mr-2" /> Carregando apuração...</TableCell></TableRow>
                )}
                {!carregando && periodos.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">Nenhum período para apurar ainda</p>
                      <p className="text-xs text-muted-foreground mt-1">Importe XMLs de NF-e acima — os períodos aparecem automaticamente por competência</p>
                    </TableCell>
                  </TableRow>
                )}
                {!carregando && periodos.map((period) => (
                  <Fragment key={period.periodo}>
                    <TableRow
                      className={`cursor-pointer transition-colors ${period.periodo === selectedPeriod ? "bg-primary/5" : ""}`}
                      onClick={() => { setSelectedPeriod(period.periodo); if (expandedPeriod === period.periodo) setExpandedPeriod(null); }}
                    >
                      <TableCell className="font-medium text-foreground">{formatPeriod(period.periodo)}</TableCell>
                      <TableCell className="text-right text-red-600">{formatCurrency(period.totalDebitosCBS)}</TableCell>
                      <TableCell className="text-right text-green-600">{formatCurrency(period.totalCreditosCBS)}</TableCell>
                      <TableCell className="text-right font-bold text-foreground">{formatCurrency(period.saldoCBS)}</TableCell>
                      <TableCell className="text-left"><StatusBadge status={period.statusApuracao} /></TableCell>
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
                    {/* ── Expanded: Detalhamento IBS + CBS ── */}
                    {expandedPeriod === period.periodo && (
                      <TableRow>
                        <TableCell colSpan={6} className="px-6 py-4">
                          <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">Detalhamento — {formatPeriod(period.periodo)}</p>
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-muted-foreground">
                                <th className="text-left pb-2">Tipo</th>
                                <th className="text-left pb-2">Documento</th>
                                <th className="text-left pb-2">NCM</th>
                                <th className="text-left pb-2">Contraparte</th>
                                <th className="text-right pb-2 pr-2 border-r border-border">Valor Op.</th>
                                <th className="text-right pb-2 pr-2">Aliq. IBS</th>
                                <th className="text-right pb-2 pr-2">Valor IBS</th>
                                <th className="text-right pb-2 pr-2">Aliq. CBS</th>
                                <th className="text-right pb-2">Valor CBS</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {detalhes.filter((d) => d.periodo === period.periodo).map((item) => (
                                <tr key={item.id}>
                                  <td className="py-2"><Badge variant="secondary" className={tipoColor[item.tipo]}>{tipoLabel[item.tipo]}</Badge></td>
                                  <td className="py-2 font-medium text-foreground">{item.documento}</td>
                                  <td className="py-2 font-mono">{item.ncm || "—"}</td>
                                  <td className="py-2"><p className="text-foreground">{item.nomeContraparte}</p><p className="text-muted-foreground">{item.cnpjContraparte}</p></td>
                                  <td className="py-2 text-right border-r border-border pr-2">{formatCurrency(item.valorOperacao)}</td>
                                  <td className="py-2 text-right pr-2">{item.aliquotaIBS > 0 ? `${item.aliquotaIBS}%` : "—"}</td>
                                  <td className="py-2 text-right pr-2">{formatCurrency(item.valorIBS)}</td>
                                  <td className="py-2 text-right pr-2">{item.aliquotaCBS > 0 ? `${item.aliquotaCBS}%` : "—"}</td>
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
          {/* Timeline */}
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

        {/* ═══ ROW 5 — Detalhamento por Item do período selecionado ═══ */}
        <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border p-4">
          <h2 className="text-lg font-bold text-foreground mb-4">Detalhamento por Item{selectedPeriod ? ` — ${formatPeriod(selectedPeriod)}` : ""}</h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input type="text" placeholder="Buscar por documento, CNPJ, NCM..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Select value={tipoFilter} onValueChange={(v) => v && setTipoFilter(v)}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="todos">Todos os Tipos</SelectItem><SelectItem value="debito">Débitos</SelectItem><SelectItem value="credito">Créditos</SelectItem><SelectItem value="pagamento">Pagamentos</SelectItem></SelectContent>
            </Select>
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
                <TableHead className="text-left">Origem do Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="[&_tr]:hover:bg-transparent">
              {filteredDetalhes.map((item) => (
                <TableRow key={item.id}>
                  <TableCell><Badge variant="secondary" className={tipoColor[item.tipo]}>{tipoLabel[item.tipo]}</Badge></TableCell>
                  <TableCell className="font-medium text-foreground">
                    {item.documento}
                    {item.nota && <p className="text-xs text-orange-600" title={item.nota}>⚠ {item.nota}</p>}
                  </TableCell>
                  <TableCell><p className="font-medium text-foreground">{item.nomeContraparte}</p><p className="text-xs text-muted-foreground">{item.cnpjContraparte}</p></TableCell>
                  <TableCell>{item.ncm ? <><p className="font-mono text-xs">{item.ncm}</p><p className="text-xs text-muted-foreground truncate max-w-[120px]">{item.descricaoNCM}</p></> : <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.valorOperacao)}</TableCell>
                  <TableCell className="text-right">{item.aliquotaIBS > 0 ? `${item.aliquotaIBS}%` : "—"}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.valorIBS)}</TableCell>
                  <TableCell className="text-right">{item.aliquotaCBS > 0 ? `${item.aliquotaCBS}%` : "—"}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.valorCBS)}</TableCell>
                  <TableCell>
                    {item.origemValor === "declarado"
                      ? <Badge variant="secondary" className="bg-green-100 text-green-800 border-transparent" title="Valor informado pelo emissor no grupo gIBSCBS do XML">Declarado no XML</Badge>
                      : <Badge variant="secondary" title="Calculado pelo motor com a alíquota da competência">Calculado</Badge>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredDetalhes.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg">Nenhum item encontrado</p>
              <p className="text-sm mt-1">{search || tipoFilter !== "todos" ? "Tente ajustar os filtros de busca" : "Importe XMLs para ver os itens apurados"}</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
