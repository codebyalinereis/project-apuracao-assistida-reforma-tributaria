"use client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { apiMetrics } from "@/lib/mock-data";
import { getStatusColor, getStatusLabel, formatDate } from "@/lib/utils";
import { Code2, Zap, Clock, CheckCircle, AlertTriangle, XCircle, Copy, Server, Key, FileCode, BarChart3 } from "lucide-react";
import { useState } from "react";

const endpoints = [
  {
    method: "GET",
    path: "/api/v1/creditos/consultar",
    description: "Consulta de créditos IBS/CBS por CNPJ e período",
    request: '{ "cnpj": "12345678000195", "dataInicio": "2025-01", "dataFim": "2025-12" }',
    response: '{ "creditos": [...], "total": 72430.50, "status": "ok" }',
  },
  {
    method: "GET",
    path: "/api/v1/fornecedores/score",
    description: "Score fiscal do fornecedor",
    request: '{ "cnpj": "12345678000195" }',
    response: '{ "score": 85, "nivel": "Bom", "creditosBloqueados": 3200.00 }',
  },
  {
    method: "POST",
    path: "/api/v1/documentos/validar",
    description: "Validação de documentos fiscais e identificação de divergências",
    request: '{ "chave": "35250812345678000195550010000012341123456789" }',
    response: '{ "valido": false, "divergencias": [...], "impacto": 4520.00 }',
  },
  {
    method: "GET",
    path: "/api/v1/simulacao/reforma",
    description: "Simulação de impacto da Reforma Tributária",
    request: '{ "cnpj": "12345678000195", "cenario": "conservador" }',
    response: '{ "impactoAnual": -15600.00, "margemAtual": 12.5, "margemReforma": 11.8 }',
  },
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
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">API Reforma Tributária</h1>
          <p className="text-sm text-slate-500">Consultas, validações e integração para sistemas terceiros</p>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <Zap className="w-8 h-8 text-green-700" />
            <div><p className="text-sm text-slate-500">Requisições Hoje</p><p className="text-xl font-bold text-slate-800">{totalReqsHoje.toLocaleString("pt-BR")}</p></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <Clock className="w-8 h-8 text-green-600" />
            <div><p className="text-sm text-slate-500">Latência Média</p><p className="text-xl font-bold text-green-600">{avgLatency.toFixed(0)}ms</p></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <Server className="w-8 h-8 text-emerald-600" />
            <div><p className="text-sm text-slate-500">Endpoints Operacionais</p><p className="text-xl font-bold text-emerald-600">{operationalCount}/{apiMetrics.length}</p></div>
          </div>
        </div>

        {/* API Key */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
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
              <button
                onClick={() => { setCopiedKey(true); setTimeout(() => setCopiedKey(false), 2000); }}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-slate-900 rounded-lg text-sm font-medium hover:bg-yellow-400"
              >
                <Copy className="w-4 h-4" />
                {copiedKey ? "Copiado!" : "Copiar"}
              </button>
            </div>
          </div>
        </div>

        {/* Endpoints Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-700" /> Status dos Endpoints
            </h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 uppercase text-xs">
                <th className="px-4 py-3 text-left font-medium">Endpoint</th>
                <th className="px-4 py-3 text-center font-medium">Req. Hoje</th>
                <th className="px-4 py-3 text-center font-medium">Req. Mês</th>
                <th className="px-4 py-3 text-center font-medium">Latência</th>
                <th className="px-4 py-3 text-center font-medium">Status</th>
                <th className="px-4 py-3 text-center font-medium">Última Chamada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apiMetrics.map(metric => (
                <tr key={metric.endpoint} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-slate-700">{metric.endpoint}</td>
                  <td className="px-4 py-3 text-center">{metric.requisicoesHoje.toLocaleString("pt-BR")}</td>
                  <td className="px-4 py-3 text-center">{metric.requisicoesMes.toLocaleString("pt-BR")}</td>
                  <td className="px-4 py-3 text-center">{metric.latenciaMedia}ms</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
                      {metric.status === "operacional" ? <CheckCircle className="w-3 h-3" /> : metric.status === "degradado" ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {getStatusLabel(metric.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs text-slate-400">{formatDate(metric.ultimaChamada)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Documentation */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <FileCode className="w-5 h-5 text-purple-600" /> Documentação dos Endpoints
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {endpoints.map(ep => (
              <div key={ep.path} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded font-mono font-bold ${methodColors[ep.method]}`}>{ep.method}</span>
                  <code className="text-xs font-mono font-medium text-slate-700">{ep.path}</code>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-slate-600">{ep.description}</p>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">REQUEST</p>
                    <pre className="bg-slate-900 text-green-400 rounded-lg p-3 text-xs font-mono overflow-x-auto">{ep.request}</pre>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">RESPONSE</p>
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
            <Code2 className="w-6 h-6 text-green-700" />
            <div>
              <h3 className="font-semibold text-green-800">Planos de Consumo</h3>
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
