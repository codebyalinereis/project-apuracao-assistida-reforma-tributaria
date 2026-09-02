"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { simulacaoCenarios } from "@/lib/mock-data";
import { fetchSimulacaoReforma } from "@/lib/api";
import { toast } from "sonner";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Calculator, TrendingUp, TrendingDown, Minus, Play, Upload } from "lucide-react";

export default function SimuladorPage() {
  const [cenarios, setCenarios] = useState(simulacaoCenarios);
  const [offline, setOffline] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = () => {
    setCarregando(true);
    fetchSimulacaoReforma()
      .then((data) => { setCenarios(data.cenarios); setOffline(false); })
      .catch(() => {
        setOffline(true);
        toast.warning("Backend indisponível — exibindo dados de demonstração");
      })
      .finally(() => setCarregando(false));
  };

  useEffect(carregar, []);

  const totalImpacto = cenarios.reduce((sum, c) => sum + c.impactoAnual, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6 fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Simulador da Reforma Tributária</h1>
          <p className="text-sm text-slate-500">Comparativo por competência: tributos declarados nas notas x IBS/CBS apurados</p>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={carregar} disabled={carregando}>
            {carregando ? "Carregando..." : "Atualizar"}
          </Button>
        </div>

        {/* Instructions */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Upload className="w-6 h-6 text-green-700" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-green-800">Como funciona a simulação?</h3>
              <p className="text-sm text-green-700 mt-1">Envie SPED, XML ou dados cadastrais para obter uma projeção detalhada do impacto da Reforma Tributária. A simulação compara a carga tributária atual (ICMS + PIS + COFINS + IPI) com o novo cenário (IBS + CBS + ISS + IPI).</p>
              <button className="mt-3 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 flex items-center gap-2">
                <Upload className="w-4 h-4" /> Importar Dados
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gradient-to-br from-green-700 to-emerald-700 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold">Impacto Total Estimado</h3>
          <p className={`text-3xl font-bold mt-2 ${totalImpacto >= 0 ? "text-green-300" : "text-red-300"}`}>
            {totalImpacto >= 0 ? "+" : ""}{formatCurrency(totalImpacto)} <span className="text-lg">/ano</span>
          </p>
          <p className="text-green-200 text-sm mt-1">{totalImpacto >= 0 ? "Economia potencial com a Reforma" : "Impacto negativo da Reforma"}</p>
        </div>

        {/* Scenarios */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {cenarios.map((cenario) => (
            <div key={cenario.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
                <h3 className="font-bold text-slate-800">{cenario.nome}</h3>
                <p className="text-xs text-slate-500 mt-1">{cenario.descricao}</p>
              </div>

              <div className="p-5 space-y-4">
                {/* Current Taxation */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Carga Atual</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span className="text-slate-600">ICMS</span><span className="font-medium">{formatCurrency(cenario.tributacaoAtual.icms)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-600">PIS</span><span className="font-medium">{formatCurrency(cenario.tributacaoAtual.pis)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-600">COFINS</span><span className="font-medium">{formatCurrency(cenario.tributacaoAtual.cofins)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-600">IPI</span><span className="font-medium">{formatCurrency(cenario.tributacaoAtual.ipi)}</span></div>
                    <div className="flex justify-between text-sm font-bold border-t pt-1.5 mt-1.5"><span className="text-slate-800">Total</span><span>{formatCurrency(cenario.tributacaoAtual.total)}</span></div>
                  </div>
                </div>

                {/* Reform Taxation */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Carga Reforma (IBS/CBS)</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span className="text-slate-600">IBS</span><span className="font-medium">{formatCurrency(cenario.tributacaoReforma.ibs)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-600">CBS</span><span className="font-medium">{formatCurrency(cenario.tributacaoReforma.cbs)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-600">ISS</span><span className="font-medium">{formatCurrency(cenario.tributacaoReforma.iss)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-slate-600">IPI</span><span className="font-medium">{formatCurrency(cenario.tributacaoReforma.ipi)}</span></div>
                    <div className="flex justify-between text-sm font-bold border-t pt-1.5 mt-1.5"><span className="text-slate-800">Total</span><span>{formatCurrency(cenario.tributacaoReforma.total)}</span></div>
                  </div>
                </div>

                {/* Impact */}
                <div className={`p-3 rounded-lg ${cenario.impactoAnual >= 0 ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
                  <div className="flex items-center gap-2">
                    {cenario.impactoAnual >= 0 ? <TrendingUp className="w-5 h-5 text-green-600" /> : <TrendingDown className="w-5 h-5 text-red-600" />}
                    <div>
                      <p className="text-sm font-bold">{cenario.impactoAnual >= 0 ? "Economia" : "Aumento"}</p>
                      <p className={`text-lg font-bold ${cenario.impactoAnual >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {cenario.impactoAnual >= 0 ? "+" : ""}{formatCurrency(cenario.impactoAnual)}/ano
                      </p>
                    </div>
                  </div>
                </div>

                {/* Margin */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-xs text-slate-400">Margem Atual</p>
                    <p className="text-sm font-bold">{formatPercentage(cenario.margemAtual)}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-xs text-slate-400">Margem Reforma</p>
                    <p className={`text-sm font-bold ${cenario.margemReforma >= cenario.margemAtual ? "text-green-600" : "text-red-600"}`}>{formatPercentage(cenario.margemReforma)}</p>
                  </div>
                </div>

                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800">
                  <Play className="w-4 h-4" /> Simular Cenário
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">Comparativo por Cenário</h3>
          <p className="text-sm text-slate-500 mb-4">Carga tributária atual vs. Reforma</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={cenarios.map(c => ({ name: c.nome, Atual: c.tributacaoAtual.total, Reforma: c.tributacaoReforma.total }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `R$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Legend />
              <Bar dataKey="Atual" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Reforma" fill="#006633" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
}
