"use client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { apiMetrics } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Code2, Zap, Clock, CheckCircle, AlertTriangle, XCircle, Copy, Server, Key, FileCode, BarChart3 } from "lucide-react";
import { useState } from "react";

const endpoints = [
  { method: "GET", path: "/api/v1/creditos/consultar", description: "Consulta de créditos IBS/CBS por CNPJ e período", request: '{ "cnpj": "12345678000195", "dataInicio": "2025-01", "dataFim": "2025-12" }', response: '{ "creditos": [...], "total": 72430.50, "status": "ok" }' },
  { method: "GET", path: "/api/v1/fornecedores/score", description: "Score fiscal do fornecedor", request: '{ "cnpj": "12345678000195" }', response: '{ "score": 85, "nivel": "Bom", "creditosBloqueados": 3200.00 }' },
  { method: "POST", path: "/api/v1/documentos/validar", description: "Validação de documentos fiscais e identificação de divergências", request: '{ "chave": "35250812345678000195550010000012341123456789" }', response: '{ "valido": false, "divergencias": [...], "impacto": 4520.00 }' },
  { method: "GET", path: "/api/v1/simulacao/reforma", description: "Simulação de impacto da Reforma Tributária", request: '{ "cnpj": "12345678000195", "cenario": "conservador" }', response: '{ "impactoAnual": -15600.00, "margemAtual": 12.5, "margemReforma": 11.8 }' },
];

const methodColors: Record<string, string> = {
  GET: "bg-green-100 text-green-700",
  POST: "bg-green-100 text-green-700",
  PUT: "bg-yellow-100 text-yellow-700",
  DELETE: "bg-red-100 text-red-700",
};

export default function APIReformaPage() {
  const [copiedKey, setCopiedKey] = useState(false);

  const totalReqsHoje = apiMetrics.reduce((s, m) => s + m.requisicoesHoje, 0);
  const avgLatency = apiMetrics.reduce((s, m) => s + m.latenciaMedia, 0) / apiMetrics.length;
  const operationalCount = apiMetrics.filter(m => m.status === "operacional").length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">API Reforma Tributária</h1>
          <p className="text-sm text-muted-foreground">Consultas, validações e integração para sistemas terceiros</p>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger-children">
          <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex items-center gap-3">
            <Zap className="w-8 h-8 text-primary" />
            <div><p className="text-sm text-muted-foreground">Requisições Hoje</p><p className="text-xl font-bold text-foreground">{totalReqsHoje.toLocaleString("pt-BR")}</p></div>
          </div>
          <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex items-center gap-3">
            <Clock className="w-8 h-8 text-success" />
            <div><p className="text-sm text-muted-foreground">Latência Média</p><p className="text-xl font-bold text-success">{avgLatency.toFixed(0)}ms</p></div>
          </div>
          <div className="bg-card rounded-xl p-4 shadow-[var(--shadow-card)] border border-card-border flex items-center gap-3">
            <Server className="w-8 h-8 text-green-600" />
            <div><p className="text-sm text-muted-foreground">Endpoints Operacionais</p><p className="text-xl font-bold text-green-600">{operationalCount}/{apiMetrics.length}</p></div>
          </div>
        </div>

        {/* API Key */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Key className="w-6 h-6 text-yellow-400" />
              <div>
                <h3 className="font-semibold">Sua Chave de API</h3>
                <p className="text-sm text-slate-300 mt-1">Mantenha sua chave segura. Não compartilhe em código público.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <code className="bg-slate-700 px-4 py-2 rounded-lg text-sm font-mono">
                rt_live_••••••••••••••••••••••••ab4c
              </code>
              <Button onClick={() => { setCopiedKey(true); setTimeout(() => setCopiedKey(false), 2000); }} className="bg-yellow-500 hover:bg-yellow-400 text-slate-900">
                <Copy className="w-4 h-4 mr-2" />{copiedKey ? "Copiado!" : "Copiar"}
              </Button>
            </div>
          </div>
        </div>

        {/* Endpoints Table */}
        <div className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" /> Status dos Endpoints
            </h3>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-left">Endpoint</TableHead>
                <TableHead className="text-center">Req. Hoje</TableHead>
                <TableHead className="text-center">Req. Mês</TableHead>
                <TableHead className="text-center">Latência</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Última Chamada</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apiMetrics.map(metric => (
                <TableRow key={metric.endpoint}>
                  <TableCell className="font-mono text-xs font-medium text-foreground">{metric.endpoint}</TableCell>
                  <TableCell className="text-center">{metric.requisicoesHoje.toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-center">{metric.requisicoesMes.toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-center">{metric.latenciaMedia}ms</TableCell>
                  <TableCell className="text-center">
                    <StatusBadge
                      status={metric.status}
                      icon={metric.status === "operacional" ? CheckCircle : metric.status === "degradado" ? AlertTriangle : XCircle}
                    />
                  </TableCell>
                  <TableCell className="text-center text-xs text-muted-foreground">{formatDate(metric.ultimaChamada)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Documentation */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <FileCode className="w-5 h-5 text-purple-600" /> Documentação dos Endpoints
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {endpoints.map(ep => (
              <div key={ep.path} className="bg-card rounded-xl shadow-[var(--shadow-card)] border border-card-border overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                  <Badge variant="secondary" className={methodColors[ep.method]}>{ep.method}</Badge>
                  <code className="text-xs font-mono font-medium text-foreground">{ep.path}</code>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-muted-foreground">{ep.description}</p>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">REQUEST</p>
                    <pre className="bg-slate-900 text-green-400 rounded-lg p-3 text-xs font-mono overflow-x-auto">{ep.request}</pre>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">RESPONSE</p>
                    <pre className="bg-slate-900 text-blue-400 rounded-lg p-3 text-xs font-mono overflow-x-auto">{ep.response}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Usage Info */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-start gap-3">
            <Code2 className="w-6 h-6 text-primary" />
            <div>
              <h3 className="font-semibold text-primary-dark">Planos de Consumo</h3>
              <p className="text-sm text-green-700 mt-1">
                A API é cobrada por faixa de consumo. Plano Básico: até 10.000 req/mês. Plano Pro: até 100.000 req/mês.
                Plano Enterprise: consumo ilimitado. Contate o suporte para upgrade.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
