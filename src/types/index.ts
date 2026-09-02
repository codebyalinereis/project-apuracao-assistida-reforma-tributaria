// ============================================
// Portal da Reforma Tributária - Tipos
// ============================================

export interface KPISummary {
  oportunidadesIdentificadas: number;
  creditosDisponiveis: number;
  aguardandoFornecedor: number;
  divergenciasRisco: number;
}

export interface CreditoIBS {
  id: string;
  documento: string;
  serie: string;
  cnpjEmissor: string;
  nomeEmissor: string;
  ncm: string;
  descricaoNCM: string;
  cfop: string;
  valorOperacao: number;
  aliquotaIBS: number;
  valorCreditoIBS: number;
  aliquotaCBS: number;
  valorCreditoCBS: number;
  valorTotalCredito: number;
  status: StatusCredito;
  motivoBloqueio?: string;
  dataEmissao: string;
  dataEntrada: string;
  acoes: AcaoCredito[];
}

export type StatusCredito =
  | 'disponivel'
  | 'bloqueado_fornecedor'
  | 'em_risco'
  | 'pendente_documentacao'
  | 'apropriado'
  | 'expirado';

export type AcaoCredito =
  | 'solicitar_regularizacao'
  | 'notificar_fornecedor'
  | 'gerar_guia'
  | 'acompanhar'
  | 'nenhuma';

export interface Fornecedor {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  uf: string;
  municipio: string;
  scoreFiscal: number;
  totalCreditoPotencial: number;
  creditoBloqueado: number;
  creditoDisponivel: number;
  pendencias: number;
  ultimos12Meses: {
    totalDocumentos: number;
    divergencias: number;
    atrasos: number;
    regularizado: boolean;
  };
  statusFornecedor: 'ativo' | 'inativo' | 'suspenso' | 'irregular';
  ultimaCompra: string;
}

export interface DocumentoFiscal {
  id: string;
  chave: string;
  numero: string;
  serie: string;
  modelo: string;
  cnpjEmissor: string;
  nomeEmissor: string;
  cnpjDestinatario: string;
  nomeDestinatario: string;
  cfop: string;
  ncm: string;
  descricaoNCM: string;
  cst: string;
  valorTotal: number;
  baseICMS: number;
  aliquotaICMS: number;
  valorICMS: number;
  valorPIS: number;
  valorCOFINS: number;
  valorIBS: number;
  valorCBS: number;
  status: StatusDocumento;
  tipoOperacao: TipoOperacao;
  divergencias: Divergencia[];
  dataEmissao: string;
  dataEntrada: string;
  dataInclusao: string;
}

export type StatusDocumento =
  | 'validado'
  | 'divergente'
  | 'pendente'
  | 'cancelado'
  | 'erro_cadastro';

export type TipoOperacao =
  | 'reconhecida'
  | 'nao_reconhecida'
  | 'uso_consumo'
  | 'devolucao'
  | 'simples_remessa';

export interface Divergencia {
  tipo: string;
  descricao: string;
  severidade: 'baixa' | 'media' | 'alta' | 'critica';
  impactoFinanceiro: number;
  campo: string;
  valorEsperado: string;
  valorEncontrado: string;
}

export interface Oportunidade {
  id: string;
  tipo: TipoOportunidade;
  titulo: string;
  descricao: string;
  valorEstimado: number;
  status: 'aberta' | 'em_andamento' | 'concluida' | 'expirada';
  cnpj: string;
  razaoSocial: string;
  dataIdentificacao: string;
  dataLimite?: string;
  prioridade: 'baixa' | 'media' | 'alta' | 'critica';
  categoria: string;
  acoes: string[];
}

export type TipoOportunidade =
  | 'credito_nao_aproveitado'
  | 'divergencia_tributaria'
  | 'economia_estimada'
  | 'recuperacao'
  | 'classificacao_ncm'
  | 'mudanca_regime';

export interface SimulacaoCenario {
  id: string;
  nome: string;
  descricao: string;
  tributacaoAtual: {
    icms: number;
    pis: number;
    cofins: number;
    ipi: number;
    total: number;
  };
  tributacaoReforma: {
    ibs: number;
    cbs: number;
    iss: number;
    ipi: number;
    total: number;
  };
  impactoAnual: number;
  impactoPercentual: number;
  margemAtual: number;
  margemReforma: number;
}

export interface EventoFiscal {
  id: string;
  tipo: string;
  descricao: string;
  status: 'rascunho' | 'transmitido' | 'aceito' | 'rejeitado' | 'cancelado';
  cnpj: string;
  dataCriacao: string;
  dataTransmissao?: string;
  protocolo?: string;
  valor: number;
  responsavel: string;
}

export interface AlertaCompliance {
  id: string;
  tipo: string;
  titulo: string;
  descricao: string;
  severidade: 'info' | 'aviso' | 'atencao' | 'critico';
  data: string;
  lido: boolean;
  modulo: string;
  acaoRecomendada: string;
}

export interface SimulacaoPrecificacao {
  produto: string;
  ncm: string;
  custo: number;
  margemAtual: number;
  precoAtual: number;
  encargosTributosAtual: number;
  encargosTributosReforma: number;
  margemReforma: number;
  precoSugerido: number;
  impactoNoPreco: number;
}

export interface APIMetric {
  endpoint: string;
  requisicoesHoje: number;
  requisicoesMes: number;
  latenciaMedia: number;
  status: 'operacional' | 'degradado' | 'indisponivel';
  ultimaChamada: string;
}

export interface ChartDataPoint {
  name: string;
  valor: number;
  quantidade?: number;
}

// ============================================
// Apuração Assistida
// ============================================

export type StatusApuracao =
  | "recebida"
  | "em_processamento"
  | "transmitida"
  | "conciliada"
  | "paga"
  | "erro";

export type TipoApuracaoItem = "debito" | "credito" | "pagamento";

export type OrigemApuracao = "gov" | "local" | "importada" | "mock";

export interface ApuracaoPeriod {
  periodo: string;
  cnpj: string;
  totalDebitosIBS: number;
  totalCreditosIBS: number;
  totalDebitosCBS: number;
  totalCreditosCBS: number;
  saldoIBS: number;
  saldoCBS: number;
  totalPagamentos: number;
  statusApuracao: StatusApuracao;
  dataRecebimento: string | null;
  dataConciliacao: string | null;
}

export interface ApuracaoItem {
  id: string;
  periodo: string;
  tipo: TipoApuracaoItem;
  documento: string;
  cfop: string;
  ncm: string;
  descricaoNCM: string;
  cnpjContraparte: string;
  nomeContraparte: string;
  valorOperacao: number;
  aliquotaIBS: number;
  valorIBS: number;
  aliquotaCBS: number;
  valorCBS: number;
  dataReferencia: string;
  nota?: string | null;
  fatorReducao?: number | null;
  origemValor?: string | null;
}

export interface DivergenciaApuracao {
  periodo: string;
  documento: string;
  tipo: string;
  descricao: string;
  impacto: number;
}

export interface ApuracaoResumo {
  periodos: ApuracaoPeriod[];
  detalhes: ApuracaoItem[];
  divergencias: DivergenciaApuracao[];
  origem: OrigemApuracao;
  aviso?: string | null;
}

export interface ImportacaoResumo {
  arquivosRecebidos: number;
  documentosImportados: number;
  documentosDuplicados: number;
  itensImportados: number;
  erros: string[];
  competencias: string[];
}

export interface GuiaPagamento {
  guia: string;
  periodo: string;
  valorIBS: number;
  valorCBS: number;
  valorTotal: number;
  vencimento: string;
  linhaDigitavel: string;
}

export interface ApuracaoSolicitacaoResponse {
  ok: boolean;
  tiquete?: string;
  periodo?: string;
  status?: string;
  error?: string;
}

export interface ApuracaoAcaoResponse {
  ok: boolean;
  periodo?: string;
  guia?: string;
  valorIBS?: number;
  valorCBS?: number;
  valorTotal?: number;
  vencimento?: string;
  linhaDigitavel?: string;
  status?: string;
  error?: string;
  timestamp?: string;
}
