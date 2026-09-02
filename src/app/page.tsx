"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import CreditTrendChart from "@/components/dashboard/CreditTrendChart";
import CreditDistributionChart from "@/components/dashboard/CreditDistributionChart";
import RecentAlerts from "@/components/dashboard/RecentAlerts";
import QuickActions from "@/components/dashboard/QuickActions";
import StatusSummary from "@/components/dashboard/StatusSummary";
import { kpiSummary, historicoMensal, distribuicaoPorNCM, alertasCompliance } from "@/lib/mock-data";
import { fetchKPI, fetchHistoricoMensal, fetchDistribuicaoNCM, fetchAlertas } from "@/lib/api";
import { AvisoBackendIndisponivel } from "@/components/ui/aviso-backend";
import type { KPISummary, ChartDataPoint, AlertaCompliance } from "@/types";
import { TrendingUp, CreditCard, Clock, AlertTriangle } from "lucide-react";

export default function DashboardPage() {
  const [kpi, setKpi] = useState<KPISummary>(kpiSummary);
  const [historico, setHistorico] = useState<ChartDataPoint[]>(historicoMensal);
  const [distribuicao, setDistribuicao] = useState<ChartDataPoint[]>(distribuicaoPorNCM);
  const [alertas, setAlertas] = useState<AlertaCompliance[]>(alertasCompliance);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    Promise.all([fetchKPI(), fetchHistoricoMensal(), fetchDistribuicaoNCM(), fetchAlertas()])
      .then(([k, h, d, a]) => {
        setKpi(k);
        setHistorico(h);
        setDistribuicao(d);
        setAlertas(a);
        setOffline(false);
      })
      .catch(() => setOffline(true));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Title + Quick Actions */}
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Visão Geral</h1>
              <p className="text-sm text-muted-foreground">Monitoramento financeiro da Reforma Tributária</p>
            </div>
          </div>
          <div className="mt-4">
            <QuickActions />
          </div>
        </div>

        <AvisoBackendIndisponivel visivel={offline} />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger-children">
          <KPICard title="Oportunidades" value={kpi.oportunidadesIdentificadas} icon={TrendingUp} color="blue" change={12.5} />
          <KPICard title="Créditos Disponíveis" value={kpi.creditosDisponiveis} icon={CreditCard} color="green" change={8.3} />
          <KPICard title="Aguardando Fornecedor" value={kpi.aguardandoFornecedor} icon={Clock} color="yellow" change={-3.1} />
          <KPICard title="Divergências / Risco" value={kpi.divergenciasRisco} icon={AlertTriangle} color="red" change={5.7} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CreditTrendChart data={historico} />
          <CreditDistributionChart data={distribuicao} />
        </div>

        {/* Bottom row: Alerts + Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <RecentAlerts alertas={alertas.slice(0, 3)} />
          <StatusSummary />
        </div>
      </div>
    </DashboardLayout>
  );
}
