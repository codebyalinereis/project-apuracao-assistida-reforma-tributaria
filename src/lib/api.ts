/**
 * API client — typed fetch functions for the Apuração Assistida backend.
 *
 * In development, Next.js rewrites /api/v1/* to http://localhost:8001/api/v1/*
 * so no CORS issues. In production, set NEXT_PUBLIC_API_URL to the real backend.
 */

import type {
  KPISummary,
  CreditoIBS,
  DocumentoFiscal,
  Fornecedor,
  Oportunidade,
  SimulacaoCenario,
  EventoFiscal,
  AlertaCompliance,
  SimulacaoPrecificacao,
  ChartDataPoint,
  ApuracaoResumo,
  ApuracaoItem,
  GuiaPagamento,
  ApuracaoSolicitacaoResponse,
  ApuracaoAcaoResponse,
  ImportacaoResumo,
} from "@/types";

const API_BASE = "/api/v1";

async function fetchJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// ── Dashboard ──────────────────────────────────────────────────────────────────

export async function fetchKPI(cnpj?: string) {
  const params = cnpj ? `?cnpj=${cnpj}` : "";
  return fetchJSON<KPISummary>(`/kpi${params}`);
}

export async function fetchHistoricoMensal() {
  return fetchJSON<ChartDataPoint[]>("/dashboard/historico-mensal");
}

export async function fetchDistribuicaoNCM() {
  return fetchJSON<ChartDataPoint[]>("/dashboard/distribuicao-ncm");
}

// ── Créditos IBS/CBS ───────────────────────────────────────────────────────────

export async function fetchCreditos(params: {
  cnpj?: string;
  dataInicio?: string;
  dataFim?: string;
  status?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<{ creditos: CreditoIBS[]; total: number; status: string }>(
    `/creditos/consultar?${search}`
  );
}

// ── Fornecedores ────────────────────────────────────────────────────────────────

export async function fetchFornecedores(params?: {
  uf?: string;
  score_min?: number;
  page?: number;
  page_size?: number;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<{ items: Fornecedor[]; total: number }>(
    `/fornecedores?${search}`
  );
}

export async function fetchFornecedorScore(cnpj: string) {
  return fetchJSON<{ fornecedor: Fornecedor; score: number; nivel: string }>(
    `/fornecedores/score?cnpj=${cnpj}`
  );
}

// ── Documentos Fiscais ────────────────────────────────────────────────────────

export async function fetchDocumentos(params?: {
  cnpj?: string;
  status?: string;
  tipo?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<{ items: DocumentoFiscal[]; total: number }>(
    `/documentos?${search}`
  );
}

export async function validarDocumento(chave: string) {
  return fetchJSON<{
    valido: boolean;
    documento: DocumentoFiscal | null;
    divergencias: import("@/types").Divergencia[];
    impacto: number;
  }>("/documentos/validar", {
    method: "POST",
    body: JSON.stringify({ chave }),
  });
}

/** Upload de XMLs de NF-e (.xml individuais ou .zip com vários). */
export async function importarXmls(files: File[]) {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  // FormData define o Content-Type multipart automaticamente — não setar header.
  const res = await fetch(`${API_BASE}/documentos/importar`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(detail || `API error ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as ImportacaoResumo;
}

// ── Oportunidades ───────────────────────────────────────────────────────────────

export async function fetchOportunidades(params?: {
  tipo?: string;
  prioridade?: string;
  status?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<Oportunidade[]>(`/oportunidades?${search}`);
}

// ── Simulação ───────────────────────────────────────────────────────────────────

export async function fetchSimulacaoReforma(params?: {
  cnpj?: string;
  cenario?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<{
    cenarios: SimulacaoCenario[];
    impactoTotal: number;
  }>(`/simulacao/reforma?${search}`);
}

export async function fetchSimulacaoPrecificacao(cnpj?: string) {
  const params = cnpj ? `?cnpj=${cnpj}` : "";
  return fetchJSON<{
    produtos: SimulacaoPrecificacao[];
    summary: {
      produtosAnalisados: number;
      margemAtualMedia: number;
      margemReformaMedia: number;
      impactoMedio: number;
    };
  }>(`/simulacao/precificacao${params}`);
}

// ── Eventos Fiscais ────────────────────────────────────────────────────────────

export async function fetchEventos(params?: {
  cnpj?: string;
  status?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<EventoFiscal[]>(`/eventos?${search}`);
}

// ── Compliance ──────────────────────────────────────────────────────────────────

export async function fetchAlertas(params?: {
  severidade?: string;
  modulo?: string;
  lido?: boolean;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<AlertaCompliance[]>(`/compliance/alertas?${search}`);
}

export async function marcarAlertaComoLido(id: string) {
  return fetchJSON<{ ok: boolean }>(`/compliance/alertas/${id}/ler`, {
    method: "PATCH",
  });
}

// ── Precificação ────────────────────────────────────────────────────────────────

export async function fetchPrecificacao(cnpj?: string) {
  const params = cnpj ? `?cnpj=${cnpj}` : "";
  return fetchJSON<{
    produtos: SimulacaoPrecificacao[];
    summary: {
      produtosAnalisados: number;
      margemAtualMedia: number;
      margemReformaMedia: number;
      impactoMedio: number;
    };
  }>(`/precificacao${params}`);
}

// ── Apuração Assistida ──────────────────────────────────────────────────────────

export async function fetchApuracao(params?: {
  cnpj?: string;
  periodo?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<ApuracaoResumo>(`/apuracao?${search}`);
}

export async function fetchApuracaoDetalhes(params: {
  periodo: string;
  tipo?: string;
}) {
  const search = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]
  );
  return fetchJSON<ApuracaoItem[]>(`/apuracao/detalhes?${search}`);
}

export async function solicitarApuracao(data: {
  cnpj: string;
  periodo: string;
  descricao?: string;
}) {
  return fetchJSON<ApuracaoSolicitacaoResponse>("/apuracao/solicitar", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function transmitirApuracao(periodo: string) {
  return fetchJSON<ApuracaoAcaoResponse>(`/apuracao/${periodo}/transmitir`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function gerarGuia(periodo: string) {
  return fetchJSON<ApuracaoAcaoResponse>(`/apuracao/${periodo}/gerar-guia`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}
