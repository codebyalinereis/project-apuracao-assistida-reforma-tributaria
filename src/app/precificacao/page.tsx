"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { simulacaoPrecificacao } from "@/lib/mock-data";
import { fetchPrecificacao } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { DollarSign, TrendingUp, TrendingDown, Package, Percent } from "lucide-react";

export default function PrecificacaoPage() {
  const [produtos, setProdutos] = useState(simulacaoPrecificacao);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    fetchPrecificacao()
      .then((data) => { setProdutos(data.produtos); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const avgMargemAtual = produtos.reduce((s, p) => s + p.margemAtual, 0) / (produtos.length || 1);
  const avgMargemReforma = produtos.reduce((s, p) => s + p.margemReforma, 0) / (produtos.length || 1);
  const avgImpacto = produtos.reduce((s, p) => s + p.impactoNoPreco, 0) / (produtos.length || 1);

  const chartData = produtos.map(p => ({
    name: p.produto.length > 15 ? p.produto.slice(0, 15) + "..." : p.produto,
    "Encargos Atual": p.encargosTributosAtual,
    "Encargos Reforma": p.encargosTributosReforma,
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Precificação Tributária</h1>
          <p className="text-sm text-slate-500">Encargo atual (PIS/COFINS) vs. reforma (IBS/CBS) por NCM importado</p>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={carregar} disabled={carregando}>
            {carregando ? "Carregando..." : "Atualizar"}
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <Package className="w-8 h-8 text-green-700" />
            <div><p className="text-sm text-slate-500">Produtos Analisados</p><p className="text-xl font-bold text-slate-800">{produtos.length}</p></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <Percent className="w-8 h-8 text-green-600" />
            <div><p className="text-sm text-slate-500">Margem Média Atual</p><p className="text-xl font-bold text-green-600">{formatPercentage(avgMargemAtual)}</p></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <Percent className={`w-8 h-8 ${avgMargemReforma >= avgMargemAtual ? "text-green-600" : "text-red-600"}`} />
            <div><p className="text-sm text-slate-500">Margem Média Reforma</p><p className={`text-xl font-bold ${avgMargemReforma >= avgMargemAtual ? "text-green-600" : "text-red-600"}`}>{formatPercentage(avgMargemReforma)}</p></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
            <DollarSign className={`w-8 h-8 ${avgImpacto <= 0 ? "text-green-600" : "text-red-600"}`} />
            <div><p className="text-sm text-slate-500">Impacto Médio no Preço</p><p className={`text-xl font-bold ${avgImpacto <= 0 ? "text-green-600" : "text-red-600"}`}>{formatPercentage(avgImpacto)}</p></div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">Comparativo de Encargos Tributários</h3>
          <p className="text-sm text-slate-500 mb-4">Cenário atual vs. Reforma por produto</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => `${(value as number).toFixed(2)}%`} />
              <Legend />
              <Bar dataKey="Encargos Atual" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Encargos Reforma" fill="#006633" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase text-xs">
                  <th className="px-3 py-3 text-left font-medium">Produto</th>
                  <th className="px-3 py-3 text-left font-medium">NCM</th>
                  <th className="px-3 py-3 text-right font-medium">Custo</th>
                  <th className="px-3 py-3 text-right font-medium">Margem Atual</th>
                  <th className="px-3 py-3 text-right font-medium">Preço Atual</th>
                  <th className="px-3 py-3 text-right font-medium">Enc. Atual</th>
                  <th className="px-3 py-3 text-right font-medium">Enc. Reforma</th>
                  <th className="px-3 py-3 text-right font-medium">Margem Ref.</th>
                  <th className="px-3 py-3 text-right font-medium">Preço Sug.</th>
                  <th className="px-3 py-3 text-center font-medium">Impacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {produtos.map((item, i) => {
                  const margemOk = item.margemReforma >= item.margemAtual;
                  return (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-medium text-slate-700">{item.produto}</td>
                      <td className="px-3 py-3 font-mono text-xs text-slate-500">{item.ncm}</td>
                      <td className="px-3 py-3 text-right">{formatCurrency(item.custo)}</td>
                      <td className="px-3 py-3 text-right text-green-600 font-medium">{formatPercentage(item.margemAtual)}</td>
                      <td className="px-3 py-3 text-right font-medium">{formatCurrency(item.precoAtual)}</td>
                      <td className="px-3 py-3 text-right text-slate-500">{formatPercentage(item.encargosTributosAtual)}</td>
                      <td className="px-3 py-3 text-right text-slate-500">{formatPercentage(item.encargosTributosReforma)}</td>
                      <td className={`px-3 py-3 text-right font-medium ${margemOk ? "text-green-600" : "text-red-600"}`}>{formatPercentage(item.margemReforma)}</td>
                      <td className="px-3 py-3 text-right font-bold">{formatCurrency(item.precoSugerido)}</td>
                      <td className="px-3 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${margemOk ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                          {margemOk ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {formatPercentage(item.impactoNoPreco)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommendation */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <h3 className="font-semibold text-indigo-800 flex items-center gap-2"><DollarSign className="w-5 h-5" /> Recomendação de Precificação</h3>
          <p className="text-sm text-indigo-700 mt-2">
            Com a Reforma Tributária, a margem média passará de {formatPercentage(avgMargemAtual)} para {formatPercentage(avgMargemReforma)}.
            {avgMargemReforma >= avgMargemAtual
              ? ` Há uma melhoria média de ${formatPercentage(avgMargemReforma - avgMargemAtual)} na margem.`
              : ` Há uma redução média de ${formatPercentage(avgMargemAtual - avgMargemReforma)} na margem.`}
            Recomendamos revisar a precificação dos produtos com maior impacto negativo para manter a competitividade.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
