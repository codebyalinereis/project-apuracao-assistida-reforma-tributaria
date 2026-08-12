# Portal da Reforma Tributária

Plataforma completa para **proteção de margem**, **recuperação de créditos** e **automação tributária** no contexto da Reforma Tributária Brasileira (IBS/CBS).

> **Posicionamento:** Da conformidade fiscal para uma plataforma de inteligência tributária com retorno financeiro mensurável.

## Tecnologias

- **Next.js 16** com App Router e Turbopack
- **TypeScript** (strict mode)
- **Tailwind CSS v4**
- **Recharts** para gráficos e visualizações
- **Lucide React** para ícones

## Módulos Implementados

| Módulo | Rota | Descrição |
|--------|------|-----------|
| Visão Geral | `/` | Dashboard com KPIs financeiros em R$, gráficos de evolução e distribuição |
| Créditos IBS/CBS | `/creditos-ibs-cbs` | Central de gestão de créditos: disponíveis, bloqueados, em risco |
| Documentos Fiscais | `/documentos-fiscais` | Auditoria e validação de NF-e com expansão de divergências |
| Fornecedores | `/fornecedores` | Score fiscal SVG, impacto nos créditos, alerta de risco |
| Oportunidades | `/oportunidades` | Créditos não aproveitados, recuperação, economia estimada |
| Simulador | `/simulador` | Cenário atual x IBS/CBS com impacto na margem |
| Compliance | `/compliance` | Alertas por severidade e gestão de eventos fiscais |
| Precificação | `/precificacao` | Impacto tributário no preço e margem por produto |
| API Reforma | `/api-reforma` | Documentação de API, métricas e chaves |

## Como executar

```bash
cd portal-reforma-tributaria
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Estrutura do Projeto

```
src/
├── app/                          # Páginas (App Router)
│   ├── layout.tsx                # Layout raiz (pt-BR, metadata)
│   ├── globals.css               # Variáveis CSS e animações
│   ├── page.tsx                  # Dashboard principal
│   ├── creditos-ibs-cbs/         # Central de Créditos IBS/CBS
│   ├── documentos-fiscais/       # Auditoria de Documentos
│   ├── fornecedores/             # Score Fiscal do Fornecedor
│   ├── oportunidades/            # Recuperação e Créditos
│   ├── simulador/                # Simulador da Reforma
│   ├── compliance/               # Alertas e Eventos Fiscais
│   ├── precificacao/             # Precificação Tributária
│   └── api-reforma/              # API e Integração
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx           # Navegação lateral colapsável
│   │   ├── Header.tsx            # Barra superior com busca
│   │   └── DashboardLayout.tsx   # Layout principal
│   ├── dashboard/
│   │   ├── KPICard.tsx           # Cards de métricas financeiras
│   │   ├── CreditTrendChart.tsx  # Gráfico de evolução (Area)
│   │   ├── CreditDistributionChart.tsx # Distribuição por NCM (Pie)
│   │   ├── RecentAlerts.tsx      # Lista de alertas recentes
│   │   ├── QuickActions.tsx      # Ações rápidas
│   │   └── StatusSummary.tsx     # Resumo de status
│   └── ui/                       # Componentes UI (extensível)
├── lib/
│   ├── utils.ts                  # Formatação e helpers
│   └── mock-data.ts              # Dados mock realistas
├── types/
│   └── index.ts                  # Definições TypeScript
└── hooks/                        # Custom hooks (extensível)
```

## Destaques

- **KPIs financeiros:** Valores em R$ em vez de contadores abstratos
- **Score Fiscal SVG:** Animação de preenchimento com cores por faixa
- **Filtros dinâmicos:** Busca por texto, status, tipo e prioridade
- **Gráficos interativos:** Recharts com tooltips e legendas
- **Divergências expandíveis:** Documentos fiscais com detalhamento inline
- **Layout responsivo:** Sidebar colapsável, grid adaptativo
- **Dados mock realistas:** CNPJs, NCMs, CFOPs e valores brasileiros

## Próximos Passos

1. Integrar APIs reais de consulta de NF-e e SPED
2. Autenticação por CNPJ e gestão de multi-empresa
3. Módulo de Painel do Contador (B2B multi-cliente)
4. Exportação de relatórios (PDF/Excel)
5. Notificações em tempo real (WebSocket)
6. Dark mode
