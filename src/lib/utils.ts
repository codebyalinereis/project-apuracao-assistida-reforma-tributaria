import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatPercentage(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value / 100);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  if (score >= 40) return "text-orange-500";
  return "text-red-600";
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return "Excelente";
  if (score >= 60) return "Bom";
  if (score >= 40) return "Atenção";
  return "Crítico";
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    disponivel: "bg-green-100 text-green-800",
    bloqueado_fornecedor: "bg-yellow-100 text-yellow-800",
    em_risco: "bg-red-100 text-red-800",
    pendente_documentacao: "bg-blue-100 text-blue-800",
    apropriado: "bg-emerald-100 text-emerald-800",
    expirado: "bg-gray-100 text-gray-800",
    validado: "bg-green-100 text-green-800",
    divergente: "bg-red-100 text-red-800",
    pendente: "bg-yellow-100 text-yellow-800",
    cancelado: "bg-gray-100 text-gray-800",
    erro_cadastro: "bg-red-100 text-red-800",
    aberta: "bg-blue-100 text-blue-800",
    em_andamento: "bg-yellow-100 text-yellow-800",
    concluida: "bg-green-100 text-green-800",
    expirada: "bg-gray-100 text-gray-800",
    rascunho: "bg-gray-100 text-gray-800",
    transmitido: "bg-blue-100 text-blue-800",
    aceito: "bg-green-100 text-green-800",
    rejeitado: "bg-red-100 text-red-800",
    ativo: "bg-green-100 text-green-800",
    inativo: "bg-gray-100 text-gray-800",
    suspenso: "bg-yellow-100 text-yellow-800",
    irregular: "bg-red-100 text-red-800",
    operacional: "bg-green-100 text-green-800",
    degradado: "bg-yellow-100 text-yellow-800",
    indisponivel: "bg-red-100 text-red-800",
    recebida: "bg-blue-100 text-blue-800",
    em_processamento: "bg-yellow-100 text-yellow-800",
    transmitida: "bg-indigo-100 text-indigo-800",
    conciliada: "bg-green-100 text-green-800",
    paga: "bg-emerald-100 text-emerald-800",
    info: "bg-blue-100 text-blue-800",
    aviso: "bg-yellow-100 text-yellow-800",
    atencao: "bg-orange-100 text-orange-800",
    critico: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    disponivel: "Disponível",
    bloqueado_fornecedor: "Bloq. Fornecedor",
    em_risco: "Em Risco",
    pendente_documentacao: "Pend. Documentação",
    apropriado: "Apropriado",
    expirado: "Expirado",
    validado: "Validado",
    divergente: "Divergente",
    pendente: "Pendente",
    cancelado: "Cancelado",
    erro_cadastro: "Erro Cadastro",
    aberta: "Aberta",
    em_andamento: "Em Andamento",
    concluida: "Concluída",
    expirada: "Expirada",
    rascunho: "Rascunho",
    transmitido: "Transmitido",
    aceito: "Aceito",
    rejeitado: "Rejeitado",
    ativo: "Ativo",
    inativo: "Inativo",
    suspenso: "Suspenso",
    irregular: "Irregular",
    operacional: "Operacional",
    degradado: "Degradado",
    indisponivel: "Indisponível",
    recebida: "Recebida",
    em_processamento: "Em Processamento",
    transmitida: "Transmitida",
    conciliada: "Conciliada",
    paga: "Paga",
    info: "Informação",
    aviso: "Aviso",
    atencao: "Atenção",
    critico: "Crítico",
  };
  return labels[status] || status;
}

export function formatPeriod(periodo: string): string {
  const [year, month] = periodo.split("-");
  const months = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez",
  ];
  return `${months[parseInt(month, 10) - 1]}/${year.slice(2)}`;
}
