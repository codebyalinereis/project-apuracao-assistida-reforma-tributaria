# Portal da Reforma Tributária

## Documentação Técnica do Projeto

---

## 1. Visão Geral

O **Portal da Reforma Tributária** é uma aplicação web completa construída com **Next.js 16** que funciona como uma plataforma de inteligência tributária para a Reforma Tributária Brasileira (IBS/CBS). O portal transforma dados fiscais em ações que **protegem margem**, **recuperam créditos** e **automatizam decisões tributárias**.

### Proposta de Valor

> Da conformidade fiscal para uma plataforma de proteção de margem, recuperação de créditos e automação tributária.

**COMPLIANCE → INTELIGÊNCIA → AÇÃO → RESULTADO FINANCEIRO**

---

## 2. Stack Técnica

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| **Next.js** | 16.3.0 | Framework React com App Router e Turbopack |
| **React** | 19.2.8 | Biblioteca UI |
| **TypeScript** | 5.x | Tipagem estática (strict mode) |
| **Tailwind CSS** | 4.x | Estilização utility-first |
| **Recharts** | 3.10.1 | Gráficos (Area, Pie, Bar) |
| **Lucide React** | 1.31.0 | Ícones vetoriais |
| **clsx + tailwind-merge** | - | Combinação de classes CSS |

---

## 3. Como Executar

### Pré-requisitos
- **Node.js** 18.17 ou superior
- **npm** 9+ (ou yarn/pnpm)

### Instalação

```bash
# Entrar no diretório do projeto
cd portal-reforma-tributaria

# Instalar dependências
npm install
```

### Comandos Disponíveis

```bash
# Servidor de desenvolvimento (http://localhost:3000)
npm run dev

# Build de produção
npm run build

# Servidor de produção (após build)
npm run start

# Lint
npm run lint
```

### Primeiro Acesso

1. Execute `npm install` para instalar as dependências
2. Execute `npm run dev`
3. Abra o navegador em **http://localhost:3000**
4. Navegue pelos módulos usando a sidebar esquerda

---

## 4. Estrutura do Projeto

```
portal-reforma-tributaria/
├── src/
│   ├── app/                              # Rotas (App Router)
│   │   ├── globals.css                   # Variáveis CSS e animações
│   │   ├── layout.tsx                    # Layout raiz (pt-BR, fonts, metadata)
│   │   ├── page.tsx                      # Dashboard principal
│   │   ├── creditos-ibs-cbs/
│   │   │   └── page.tsx                  # Central de Créditos IBS/CBS
│   │   ├── documentos-fiscais/
│   │   │   └── page.tsx                  # Auditoria de Documentos Fiscais
│   │   ├── fornecedores/
│   │   │   └── page.tsx                  # Score Fiscal do Fornecedor
│   │   ├── oportunidades/
│   │   │   └── page.tsx                  # Oportunidades de Recuperação
│   │   ├── simulador/
│   │   │   └── page.tsx                  # Simulador da Reforma
│   │   ├── compliance/
│   │   │   └── page.tsx                  # Compliance e Eventos Fiscais
│   │   ├── precificacao/
│   │   │   └── page.tsx                  # Precificação Tributária
│   │   └── api-reforma/
│   │       └── page.tsx                  # API e Integração
│   │
│   ├── components/
│   │   ├── layout/                       # Componentes de layout
│   │   │   ├── Sidebar.tsx               # Navegação lateral colapsável
│   │   │   ├── Header.tsx                # Barra superior (busca, user)
│   │   │   └── DashboardLayout.tsx       # Layout compositor (Sidebar + Header + Content)
│   │   │
│   │   ├── dashboard/                    # Componentes do Dashboard
│   │   │   ├── KPICard.tsx               # Card de métrica financeira
│   │   │   ├── CreditTrendChart.tsx      # Gráfico de evolução (Area Chart)
│   │   │   ├── CreditDistributionChart.tsx # Gráfico de distribuição NCM (Pie)
│   │   │   ├── RecentAlerts.tsx          # Lista de alertas recentes
│   │   │   ├── QuickActions.tsx          # Grid de ações rápidas
│   │   │   └── StatusSummary.tsx         # Resumo de status (4 colunas)
│   │   │
│   │   └── ui/                           # Componentes UI genéricos (extensível)
│   │
│   ├── lib/
│   │   ├── utils.ts                      # Funções utilitárias (formatação, cores)
│   │   └── mock-data.ts                  # Dados mock realistas (14 exports)
│   │
│   ├── types/
│   │   └── index.ts                      # Definições TypeScript (18 tipos)
│   │
│   └── hooks/                            # Custom hooks (extensível)
│
├── public/                               # Assets estáticos
├── package.json                          # Dependências e scripts
├── tsconfig.json                         # Configuração TypeScript
├── next.config.ts                        # Configuração Next.js
├── postcss.config.mjs                    # PostCSS (Tailwind v4)
├── eslint.config.mjs                     # ESLint
└── README.md                             # Documentação geral
```

---

## 5. Módulos Detalhados

### 5.1 Visão Geral (`/`)
**Dashboard principal** com foco financeiro:
- 4 KPI cards: Oportunidades (R$), Créditos Disponíveis (R$), Aguardando Fornecedor (R$), Divergências/Risco (R$)
- Gráfico de evolução de créditos (Area Chart, 12 meses)
- Gráfico de distribuição por NCM (Pie Chart)
- Alertas recentes com severidade
- Ações rápidas (6 atalhos)
- Resumo de status (validados, divergências, pendentes, em risco)

### 5.2 Créditos IBS/CBS (`/creditos-ibs-cbs`)
**Central de gestão de créditos** — coração operacional:
- Cards resumo: Total, Disponíveis, Bloqueados, Em Risco
- Filtros por texto (NF, emissor, CNPJ) e status
- Tabela com colunas: NF, Emissor, NCM, Crédito IBS, Crédito CBS, Total, Status, Data, Ações
- Badges de status coloridos com ícones
- Botões de ação: ver detalhes, acompanhar, alerta

### 5.3 Documentos Fiscais (`/documentos-fiscais`)
**Auditoria preventiva** de NF-e:
- Tabs por tipo de operação: Reconhecidas, Não Reconhecidas, Uso/Consumo
- Linhas expansíveis com detalhes da divergência
- Cada divergência mostra: severidade, descrição, campo, esperado vs encontrado, impacto R$
- Filtros por texto, status e tipo

### 5.4 Fornecedores (`/fornecedores`)
**Score Fiscal** com visual SVG animado:
- **ScoreRing**: Componente SVG com animação de preenchimento (0-100)
- Banner de alerta para fornecedores com score < 50
- Cards com: score, CNPJ, UF, crédito potencial/bloqueado/disponível
- Stats 12 meses: documentos, divergências, atrasos, regularidade
- Ordenação automática por score (menor score = maior risco primeiro)

### 5.5 Oportunidades (`/oportunidades`)
**Identificação de valor** financeiro:
- Cards com borda colorida por prioridade (crítica=vermelho, alta=laranja, média=amarelo, baixa=azul)
- Valor estimado em destaque verde
- Filtros por tipo, prioridade e status
- Badge de estrela para oportunidades críticas e altas

### 5.6 Simulador (`/simulador`)
**Comparativo cenário atual x IBS/CBS**:
- 3 cenários completos (eletrônicos, alimentícios, serviços industriais)
- Detalhamento: ICMS/PIS/COFINS/IPI vs IBS/CBS/ISS/IPI
- Impacto anual em R$ e percentual
- Comparativo de margem atual vs reforma
- Gráfico de barras comparativo

### 5.7 Compliance (`/compliance`)
**Alertas + Eventos Fiscais** lado a lado:
- Alertas filtráveis por severidade (crítico, atenção, aviso, info)
- Cards de alerta com: ícone, título, módulo, ação recomendada
- Eventos fiscais com gestão de ciclo (rascunho → transmitido → aceito/rejeitado)
- Ações contextuais por status

### 5.8 Precificação (`/precificacao`)
**Impacto no preço e margem** por produto:
- Cards resumo: produtos analisados, margem atual, margem reforma, impacto médio
- Gráfico comparativo de encargos tributários
- Tabela completa: produto, NCM, custo, margens, preços, impacto %
- Seção de recomendação com análise consolidada

### 5.9 API Reforma (`/api-reforma`)
**Documentação e monitoramento** de API:
- Status dos endpoints (operacional/degradado/indisponível)
- Chave de API com botão copiar
- Cards de documentação com request/response JSON
- Planos de consumo

---

## 6. Tipos de Dados (`src/types/index.ts`)

| Tipo | Descrição |
|------|-----------|
| `KPISummary` | Resumo dos 4 KPIs financeiros |
| `CreditoIBS` | Crédito com IBS/CBS separados, status, ações |
| `Fornecedor` | Score fiscal, créditos, pendências, stats 12 meses |
| `DocumentoFiscal` | NF completa com divergências |
| `Divergencia` | Detalhe de divergência com severidade e impacto R$ |
| `Oportunidade` | Oportunidade com tipo, prioridade, valor estimado |
| `SimulacaoCenario` | Comparativo atual vs reforma |
| `EventoFiscal` | Evento com ciclo de vida |
| `AlertaCompliance` | Alerta com severidade e ação recomendada |
| `SimulacaoPrecificacao` | Impacto no preço por produto |
| `APIMetric` | Métricas de endpoint |
| `ChartDataPoint` | Ponto genérico para gráficos |

---

## 7. Dados Mock (`src/lib/mock-data.ts`)

14 exports com dados realistas:

| Export | Quantidade | Conteúdo |
|--------|-----------|----------|
| `kpiSummary` | 1 objeto | 4 KPIs financeiros |
| `creditosIBS` | 8 registros | 4 status diferentes, NCMs reais |
| `fornecedores` | 6 registros | Scores 20-95, 6 UFs |
| `documentosFiscais` | 8 registros | 1-3 divergências cada |
| `oportunidades` | 6 registros | R$ 8.5k - R$ 120k |
| `simulacaoCenarios` | 3 cenários | Impacto positivo e negativo |
| `eventosFiscais` | 5 eventos | 5 statuses |
| `alertasCompliance` | 8 alertas | 4 severidades, 7 módulos |
| `simulacaoPrecificacao` | 6 produtos | Margens e preços |
| `apiMetrics` | 5 endpoints | Latência e status |
| `historicoMensal` | 12 pontos | Gráfico de evolução |
| `distribuicaoPorNCM` | 6 categorias | Gráfico de pizza |
| `distribuicaoPorUF` | 6 estados | Distribuição geográfica |
| `tendenciaCredito` | 12 pontos | Tendência de crédito |

---

## 8. Utilitários (`src/lib/utils.ts`)

| Função | Descrição |
|--------|-----------|
| `cn(...classes)` | Combinação de classes com `clsx` + `tailwind-merge` |
| `formatCurrency(valor)` | Formata para R$ (BRL) |
| `formatPercentage(valor)` | Formata para % (valor/100) |
| `formatNumber(valor)` | Formata número com separador de milhar |
| `formatDate(data)` | Formata para dd/mm/aaaa |
| `getScoreColor(score)` | Cor do score (verde/amarelo/laranja/vermelho) |
| `getScoreLabel(score)` | Label do score (Excelente/Bom/Atenção/Crítico) |
| `getStatusColor(status)` | Cor do badge de status |
| `getStatusLabel(status)` | Label em português do status |

---

## 9. Design System

### Paleta de Cores
- **Primary (Azul):** #2563eb / #3b82f6 / #1d4ed8
- **Success (Verde):** #16a34a / #22c55e
- **Warning (Amarelo):** #f59e0b / #fbbf24
- **Danger (Vermelho):** #dc2626 / #ef4444
- **Sidebar:** bg-slate-900 com texto slate-300
- **Cards:** bg-white com shadow-sm

### Componentes Visuais
- **ScoreRing**: SVG animado com gradiente de cor por faixa
- **KPICard**: Card com ícone colorido, valor R$, variação %
- **Cards com borda lateral**: Prioridade/operação por cor
- **Badges**: Status/severidade com cores semânticas
- **Tabelas**: Cabeçalho slate-50, linhas hover slate-50, divisores

### Animações
- `fade-in`: Entrada suave (translateY + opacity)
- `card-hover`: Elevação sutil no hover (box-shadow + translateY)
- `score-ring-animated`: Preenchimento do círculo de score

---

## 10. Próximos Passos (Roadmap)

### Fase 1 — MVP (este protótipo)
- [x] Visão Geral com KPIs financeiros
- [x] Central de Créditos IBS/CBS
- [x] Documentos Fiscais com divergências
- [x] Fornecedores com Score Fiscal
- [x] Oportunidades de recuperação
- [x] Simulador da Reforma
- [x] Compliance e Eventos
- [x] Precificação Tributária
- [x] API Reforma

### Fase 2 — Integração
- [ ] Conectar APIs reais de consulta NF-e
- [ ] Autenticação por CNPJ
- [ ] Gestão multi-empresa
- [ ] Importação real de SPED/XML

### Fase 3 — Premium
- [ ] Painel do Contador (B2B multi-cliente)
- [ ] Auditoria preventiva em tempo real
- [ ] Notificações WebSocket
- [ ] Exportação PDF/Excel
- [ ] Dark mode

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
