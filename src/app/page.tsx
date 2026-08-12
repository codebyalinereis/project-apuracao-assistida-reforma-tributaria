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
      <div className="space-y-6 fade-in">
        {/* Title */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Visão Geral</h1>
          <p className="text-sm text-slate-500">Monitoramento financeiro da Reforma Tributária</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <KPICard
            title="Oportunidades Identificadas"
            value={kpiSummary.oportunidadesIdentificadas}
            icon={TrendingUp}
            color="blue"
            change={12.5}
            changeLabel="vs. mês anterior"
          />
          <KPICard
            title="Créditos Disponíveis"
            value={kpiSummary.creditosDisponiveis}
            icon={CreditCard}
            color="green"
            change={8.3}
            changeLabel="vs. mês anterior"
          />
          <KPICard
            title="Aguardando Fornecedor"
            value={kpiSummary.aguardandoFornecedor}
            icon={Clock}
            color="yellow"
            change={-3.1}
            changeLabel="vs. mês anterior"
          />
          <KPICard
            title="Divergências / Risco"
            value={kpiSummary.divergenciasRisco}
            icon={AlertTriangle}
            color="red"
            change={5.7}
            changeLabel="vs. mês anterior"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CreditTrendChart data={historicoMensal} />
          <CreditDistributionChart data={distribuicaoPorNCM} />
        </div>

        {/* Alerts & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentAlerts alertas={alertasCompliance.slice(0, 5)} />
          <QuickActions />
        </div>

        {/* Status Summary */}
        <StatusSummary />
      </div>
    </DashboardLayout>
  );
}
