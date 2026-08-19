"use client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import CreditTrendChart from "@/components/dashboard/CreditTrendChart";
import CreditDistributionChart from "@/components/dashboard/CreditDistributionChart";
import RecentAlerts from "@/components/dashboard/RecentAlerts";
import QuickActions from "@/components/dashboard/QuickActions";
import StatusSummary from "@/components/dashboard/StatusSummary";
import { kpiSummary, historicoMensal, distribuicaoPorNCM, alertasCompliance } from "@/lib/mock-data";
import { TrendingUp, CreditCard, Clock, AlertTriangle } from "lucide-react";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-3 fade-in overflow-hidden" style={{ height: "calc(100vh - 64px - 48px)" }}>
        {/* Title + Quick Actions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold text-slate-800">Visão Geral</h1>
              <p className="text-xs text-slate-500">Monitoramento financeiro da Reforma Tributária</p>
            </div>
          </div>
          <QuickActions />
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-3">
          <KPICard
            title="Oportunidades"
            value={kpiSummary.oportunidadesIdentificadas}
            icon={TrendingUp}
            color="blue"
            change={12.5}
          />
          <KPICard
            title="Créditos Disponíveis"
            value={kpiSummary.creditosDisponiveis}
            icon={CreditCard}
            color="green"
            change={8.3}
          />
          <KPICard
            title="Aguardando Fornecedor"
            value={kpiSummary.aguardandoFornecedor}
            icon={Clock}
            color="yellow"
            change={-3.1}
          />
          <KPICard
            title="Divergências / Risco"
            value={kpiSummary.divergenciasRisco}
            icon={AlertTriangle}
            color="red"
            change={5.7}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-3 min-h-0 flex-1">
          <CreditTrendChart data={historicoMensal} />
          <CreditDistributionChart data={distribuicaoPorNCM} />
        </div>

        {/* Bottom row: Alerts + Status */}
        <div className="grid grid-cols-2 gap-3">
          <RecentAlerts alertas={alertasCompliance.slice(0, 3)} />
          <StatusSummary />
        </div>
      </div>
    </DashboardLayout>
  );
}
