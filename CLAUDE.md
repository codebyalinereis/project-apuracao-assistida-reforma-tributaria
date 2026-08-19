# Portal da Reforma Tributária — Apura

## Documentação Técnica do Projeto

---

## 1. Visão Geral

O **Apura** é uma aplicação web completa construída com **Next.js 16** que funciona como uma plataforma de inteligência tributária para a Reforma Tributária Brasileira (IBS/CBS). O portal transforma dados fiscais em ações que **protegem margem**, **recuperam créditos** e **automatizam decisões tributárias**.

### Proposta de Valor

> Da conformidade fiscal para uma plataforma de proteção de margem, recuperação de créditos e automação tributária.

**COMPLIANCE → INTELIGÊNCIA → AÇÃO → RESULTADO FINANCEIRO**

### Integração com Backend

O portal consome a API do microserviço **Apuração Assistida** (Python/FastAPI) para obter dados fiscais reais. Em desenvolvimento, o backend opera em **modo mock** (`MOCK_MODE=true`) servindo dados simulados. O Next.js faz proxy de `/api/v1/*` para o backend via rewrites.

---

## 2. Stack Técnica

### Frontend

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| **Next.js** | 16.3.0 | Framework React com App Router (Turbopack desabilitado) |
| **React** | 19.2.8 | Biblioteca UI |
| **TypeScript** | 5.x | Tipagem estática (strict mode) |
| **Tailwind CSS** | 4.x | Estilização utility-first |
| **Recharts** | 3.10.1 | Gráficos (Area, Pie, Bar) |
| **Lucide React** | 1.31.0 | Ícones vetoriais |
| **clsx + tailwind-merge** | - | Combinação de classes CSS |

### Backend (microserviço separado)

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| **Python** | 3.14.x | Runtime |
| **FastAPI** | 0.115+ | Framework API async |
| **SQLAlchemy** | 2.x | ORM async (SQLite em dev) |
| **Pydantic** | 2.x | Validação de schemas |
| **structlog** | - | Logging estruturado |
| **uvicorn** | - | Servidor ASGI |

---

## 3. Como Executar

### Pré-requisitos
- **Node.js** 18.17 ou superior
- **Python** 3.11+ (para o backend)
- **npm** 9+ (ou yarn/pnpm)

### Frontend

```bash
# Entrar no diretório do projeto
cd project-apuracao-assistida-reforma-tributaria

# Instalar dependências
npm install

# Servidor de desenvolvimento (http://localhost:3000)
npm run dev

# Build de produção
npm run build

# Lint
npm run lint
```

### Backend

```bash
# Entrar no diretório do backend
cd msc-projeto-apuracao-assistida

# Instalar dependências
pip install -r requirements.txt

# Modo mock (dados simulados, sem integração gov)
MOCK_MODE=true python -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload

# Documentação Swagger
# Abra http://localhost:8001/docs no navegador
```

### Configuração do Proxy

O `next.config.ts` faz rewrite de `/api/v1/*` para o backend:

```typescript
// next.config.ts
{
  turbopack: false,  // desabilitado por crash no Windows
  async rewrites() {
    return [{
      source: "/api/v1/:path*",
      destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}/api/v1/:path*`,
    }];
  },
}
```

> **Nota:** `turbopack: false` é necessário no Windows devido a bug de range index. O warning no build é esperado e inofensivo.

### Primeiro Acesso

1. Execute o backend: `MOCK_MODE=true python -m uvicorn app.main:app --port 8001 --reload`
2. Execute o frontend: `npm run dev`
3. Abra o navegador em **http://localhost:3000**
4. Navegue pelos módulos usando a sidebar esquerda

---

## 4. Estrutura do Projeto

### Frontend

```
project-apuracao-assistida-reforma-tributaria/
├── src/
│   ├── app/                              # Rotas (App Router)
│   │   ├── globals.css                   # Variáveis CSS e animações
│   │   ├── layout.tsx                    # Layout raiz (pt-BR, fonts, metadata)
│   │   ├── page.tsx                      # Dashboard principal
│   │   ├── apuracao/
│   │   │   └── page.tsx                  # ★ Apuração Assistida (transmissão + emissão)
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
│   │   ├── utils.ts                      # Funções utilitárias (formatação, cores, status)
│   │   ├── mock-data.ts                  # Dados mock realistas (17 exports)
│   │   └── api.ts                        # ★ Client API typed (fetch functions)
│   │
│   ├── types/
│   │   └── index.ts                      # Definições TypeScript (21 tipos)
│   │
│   └── hooks/                            # Custom hooks (extensível)
│
├── public/                               # Assets estáticos
├── package.json                          # Dependências e scripts
├── tsconfig.json                         # Configuração TypeScript
├── next.config.ts                        # Configuração Next.js (rewrite proxy)
├── postcss.config.mjs                    # PostCSS (Tailwind v4)
├── eslint.config.mjs                     # ESLint
└── CLAUDE.md                             # Este arquivo
```

### Backend (repositório separado: `msc-projeto-apuracao-assistida`)

```
msc-projeto-apuracao-assistida/
├── app/
│   ├── main.py                           # FastAPI app, lifespan, routers
│   ├── config.py                         # Settings (env vars, mock mode)
│   ├── database.py                       # SQLAlchemy async engine + session
│   ├── models/                           # SQLAlchemy models (10 tabelas)
│   │   ├── __init__.py                   # Importa todos os modelos (necessário!)
│   │   ├── base.py                       # Base declarativa
│   │   ├── credito.py                    # CreditoModel
│   │   ├── cst_entry.py                  # CSTEntryModel (cache CST)
│   │   ├── documento_fiscal.py           # DocumentoFiscalModel
│   │   ├── evento_fiscal.py              # EventoFiscalModel
│   │   ├── fornecedor.py                 # FornecedorModel
│   │   ├── oportunidade.py               # OportunidadeModel
│   │   ├── alerta_compliance.py          # AlertaComplianceModel
│   │   ├── simulacao.py                  # SimulacaoCenarioModel + PrecificacaoModel
│   │   └── webhook_event.py              # WebhookEventModel
│   ├── schemas/                          # Pydantic schemas
│   │   ├── common.py                     # Enums + tipos genéricos (StatusApuracao, etc.)
│   │   └── apuracao.py                   # ApuracaoPeriod, ApuracaoItem, ApuracaoResumo, SolicitarApuracaoRequest
│   ├── routers/                          # Endpoints API
│   │   ├── health.py                     # GET /api/v1/health
│   │   ├── kpi.py                        # GET /api/v1/kpi
│   │   ├── creditos.py                   # GET /api/v1/creditos/*
│   │   ├── fornecedores.py               # GET /api/v1/fornecedores/*
│   │   ├── documentos.py                  # GET /api/v1/documentos/*
│   │   ├── simulacao.py                  # GET /api/v1/simulacao/*
│   │   ├── oportunidades.py              # GET /api/v1/oportunidades
│   │   ├── eventos.py                    # GET /api/v1/eventos
│   │   ├── compliance.py                 # GET /api/v1/compliance/alertas/*
│   │   ├── precificacao.py              # GET /api/v1/precificacao
│   │   ├── apuracao.py                   # ★ GET + POST /api/v1/apuracao/*
│   │   └── webhook.py                    # POST /api/v1/webhook/gov, GET /api/v1/webhook/events
│   └── mock/
│       ├── data.py                       # Dados estáticos mock (APURACAO_PERIODOS, etc.)
│       └── seed.py                       # Seed script para SQLite
├── data/                                 # SQLite database (gerada em runtime)
│   └── apuracao.db
├── requirements.txt
└── README.md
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

### 5.2 ★ Apuração Assistida (`/apuracao`)
**Módulo central de transmissão e emissão** — coração operacional da plataforma:

**Fluxo completo:**
```
Solicitar Apuração → Governo calcula → Receber dados → Conciliar → Transmitir → Gerar Guia → Pagar
```

**Componentes da página:**
- **Row 1:** Título + seletor de período (input month) + botão "Solicitar Apuração"
- **Row 2:** 4 KPI cards — Débitos IBS, Créditos IBS, Saldo a Pagar (IBS), Pagamentos
- **Row 3 (2/3):** Tabela de períodos com linhas expansíveis
  - Colunas: Período, Débitos IBS, Créditos IBS, Saldo IBS, Pagamentos, Status, **Ações**
  - **Ações contextuais por status:**
    - `recebida` / `conciliada` → **Transmitir** (verde) + **Gerar Guia** (azul)
    - `em_processamento` → **Aguardando...** (cinza, disabled)
    - `transmitida` → **Aguardando confirmação** + **Gerar Guia**
    - `erro` → **Retificar** (laranja)
    - `paga` → **Ver Guia**
  - Linha expansível com detalhamento completo (tipo, documento, NCM, contraparte, valores)
- **Row 3 (1/3):** Timeline de eventos (webhook) com dots coloridos por status
- **Row 4:** Tabela detalhada com filtros (texto, tipo), subtotais e ações (Conciliar, Gerar Guia)

**3 Modais interativos:**

| Modal | Gatilho | Campos | Ação |
|-------|---------|--------|------|
| **Solicitar Apuração** | Botão "Solicitar" (header) | CNPJ, Período (month), Descrição (opcional) | POST `/apuracao/solicitar` |
| **Confirmar Transmissão** | Botão "Transmitir" (tabela) | Resumo: débitos, créditos, saldo IBS/CBS | POST `/apuracao/{periodo}/transmitir` |
| **Gerar Guia de Pagamento** | Botão "Gerar Guia" (tabela) | Nº guia, valores IBS/CBS/Total, vencimento, linha digitável | POST `/apuracao/{periodo}/gerar-guia` |

**Toast notifications** — feedback visual automático (verde=success, vermelho=error, azul=info) com auto-dismiss em 4s.

**Timeline local** — cada ação adiciona evento à lista de eventos sem necessidade de refresh.

### 5.3 Créditos IBS/CBS (`/creditos-ibs-cbs`)
**Central de gestão de créditos**:
- Cards resumo: Total, Disponíveis, Bloqueados, Em Risco
- Filtros por texto (NF, emissor, CNPJ) e status
- Tabela com colunas: NF, Emissor, NCM, Crédito IBS, Crédito CBS, Total, Status, Data, Ações
- Badges de status coloridos com ícones
- Botões de ação: ver detalhes, acompanhar, alerta

### 5.4 Documentos Fiscais (`/documentos-fiscais`)
**Auditoria preventiva** de NF-e:
- Tabs por tipo de operação: Reconhecidas, Não Reconhecidas, Uso/Consumo
- Linhas expansíveis com detalhes da divergência
- Cada divergência mostra: severidade, descrição, campo, esperado vs encontrado, impacto R$
- Filtros por texto, status e tipo

### 5.5 Fornecedores (`/fornecedores`)
**Score Fiscal** com visual SVG animado:
- **ScoreRing**: Componente SVG com animação de preenchimento (0-100)
- Banner de alerta para fornecedores com score < 50
- Cards com: score, CNPJ, UF, crédito potencial/bloqueado/disponível
- Stats 12 meses: documentos, divergências, atrasos, regularidade
- Ordenação automática por score (menor score = maior risco primeiro)

### 5.6 Oportunidades (`/oportunidades`)
**Identificação de valor** financeiro:
- Cards com borda colorida por prioridade (crítica=vermelho, alta=laranja, média=amarelo, baixa=azul)
- Valor estimado em destaque verde
- Filtros por tipo, prioridade e status
- Badge de estrela para oportunidades críticas e altas

### 5.7 Simulador (`/simulador`)
**Comparativo cenário atual x IBS/CBS**:
- 3 cenários completos (eletrônicos, alimentícios, serviços industriais)
- Detalhamento: ICMS/PIS/COFINS/IPI vs IBS/CBS/ISS/IPI
- Impacto anual em R$ e percentual
- Comparativo de margem atual vs reforma
- Gráfico de barras comparativo

### 5.8 Compliance (`/compliance`)
**Alertas + Eventos Fiscais** lado a lado:
- Alertas filtráveis por severidade (crítico, atenção, aviso, info)
- Cards de alerta com: ícone, título, módulo, ação recomendada
- Eventos fiscais com gestão de ciclo (rascunho → transmitido → aceito/rejeitado)
- Ações contextuais por status

### 5.9 Precificação (`/precificacao`)
**Impacto no preço e margem** por produto:
- Cards resumo: produtos analisados, margem atual, margem reforma, impacto médio
- Gráfico comparativo de encargos tributários
- Tabela completa: produto, NCM, custo, margens, preços, impacto %
- Seção de recomendação com análise consolidada

### 5.10 API Reforma (`/api-reforma`)
**Documentação e monitoramento** de API:
- Status dos endpoints (operacional/degradado/indisponível)
- Chave de API com botão copiar
- Cards de documentação com request/response JSON
- Planos de consumo

---

## 6. Tipos de Dados (`src/types/index.ts`)

21 tipos no total:

### Tipos Core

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

### Tipos Apuração Assistida

| Tipo | Descrição |
|------|-----------|
| `StatusApuracao` | Union: `"recebida"` \| `"em_processamento"` \| `"transmitida"` \| `"conciliada"` \| `"paga"` \| `"erro"` |
| `TipoApuracaoItem` | Union: `"debito"` \| `"credito"` \| `"pagamento"` |
| `ApuracaoPeriod` | Período com totais (débitos, créditos, saldo, pagamentos) + status |
| `ApuracaoItem` | Item individual com NCM, contraparte, alíquotas, valores IBS/CBS |
| `ApuracaoResumo` | Resposta completa: lista de períodos + detalhes + divergências |
| `GuiaPagamento` | Guia gerada: nº guia, valores IBS/CBS, vencimento, linha digitável |
| `ApuracaoSolicitacaoResponse` | Resposta do solicitar: ok, tiquete, periodo, status, error |
| `ApuracaoAcaoResponse` | Resposta de transmitir/gerar-guia: ok, guia, valores, timestamp, error |

---

## 7. Dados Mock

### Frontend (`src/lib/mock-data.ts`)

17 exports com dados realistas:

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
| `apuracaoPeriodos` | 6 períodos | Jul-Dez 2025, 6 statuses diferentes |
| `apuracaoDetalhes` | 18 itens | 3 por período (débitos + créditos + pagamentos) |
| `webhookEvents` | 7 eventos | 4 tipos (solicitacao, recebimento, transmissao, guia) |

### Backend (`app/mock/data.py`)

| Export | Conteúdo |
|--------|----------|
| `APURACAO_PERIODOS` | 6 períodos (Jul-Dez 2025) com status variados |
| `APURACAO_DETALHES` | 18 itens de apuração (3 por período) |

---

## 8. API Client (`src/lib/api.ts`)

Funções `fetch` tipadas para o backend. Todas usam `fetchJSON<T>()` interno que chama `/api/v1/*` via proxy Next.js.

### Endpoints de Apuração

| Função | Método | Path | Parâmetros |
|--------|--------|------|------------|
| `fetchApuracao()` | GET | `/apuracao` | `cnpj?`, `periodo?` |
| `fetchApuracaoDetalhes()` | GET | `/apuracao/detalhes` | `periodo` (obrigatório), `tipo?` |
| `solicitarApuracao()` | POST | `/apuracao/solicitar` | `{ cnpj, periodo, descricao? }` |
| `transmitirApuracao()` | POST | `/apuracao/{periodo}/transmitir` | `periodo` |
| `gerarGuia()` | POST | `/apuracao/{periodo}/gerar-guia` | `periodo` |

### Outros Endpoints

| Função | Método | Path |
|--------|--------|------|
| `fetchKPI()` | GET | `/kpi` |
| `fetchHistoricoMensal()` | GET | `/dashboard/historico-mensal` |
| `fetchDistribuicaoNCM()` | GET | `/dashboard/distribuicao-ncm` |
| `fetchCreditos()` | GET | `/creditos/consultar` |
| `fetchFornecedores()` | GET | `/fornecedores` |
| `fetchFornecedorScore()` | GET | `/fornecedores/score` |
| `fetchDocumentos()` | GET | `/documentos` |
| `validarDocumento()` | POST | `/documentos/validar` |
| `fetchOportunidades()` | GET | `/oportunidades` |
| `fetchSimulacaoReforma()` | GET | `/simulacao/reforma` |
| `fetchSimulacaoPrecificacao()` | GET | `/simulacao/precificacao` |
| `fetchEventos()` | GET | `/eventos` |
| `fetchAlertas()` | GET | `/compliance/alertas` |
| `marcarAlertaComoLido()` | PATCH | `/compliance/alertas/{id}/ler` |
| `fetchPrecificacao()` | GET | `/precificacao` |

---

## 9. Backend API — Endpoints Completos

### GET Endpoints (dados)

| Método | Path | Descrição |
|--------|------|-----------|
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/kpi` | KPIs financeiros |
| GET | `/api/v1/dashboard/historico-mensal` | Gráfico 12 meses |
| GET | `/api/v1/dashboard/distribuicao-ncm` | Distribuição NCM |
| GET | `/api/v1/creditos/consultar` | Créditos com filtros |
| GET | `/api/v1/creditos/{id}` | Crédito por ID |
| GET | `/api/v1/fornecedores` | Lista fornecedores |
| GET | `/api/v1/fornecedores/score` | Score por CNPJ |
| GET | `/api/v1/documentos` | Documentos fiscais |
| GET | `/api/v1/documentos/{id}` | Documento por ID |
| GET | `/api/v1/oportunidades` | Oportunidades |
| GET | `/api/v1/simulacao/reforma` | Simulação reforma |
| GET | `/api/v1/simulacao/precificacao` | Precificação |
| GET | `/api/v1/eventos` | Eventos fiscais |
| GET | `/api/v1/compliance/alertas` | Alertas compliance |
| GET | `/api/v1/compliance/alertas/{id}/ler` | Marcar alerta como lido |
| GET | `/api/v1/precificacao` | Precificação |
| GET | `/api/v1/apuracao` | Resumo de períodos de apuração |
| GET | `/api/v1/apuracao/detalhes` | Detalhes por período |
| GET | `/api/v1/webhook/events` | Eventos webhook recebidos |

### POST Endpoints (ações)

| Método | Path | Descrição | Mock Behavior |
|--------|------|-----------|---------------|
| POST | `/api/v1/documentos/validar` | Validar documento | Verifica divergências |
| POST | `/api/v1/webhook/gov` | Receber webhook gov | Processa callback |
| POST | `/api/v1/apuracao/solicitar` | Solicitar apuração | Cria período `em_processamento`, retorna tiquete `TQT-XXXXXXXX` |
| POST | `/api/v1/apuracao/{periodo}/transmitir` | Transmitir apuração | Muda status `recebida`/`conciliada` → `transmitida` |
| POST | `/api/v1/apuracao/{periodo}/gerar-guia` | Gerar guia de pagamento | Retorna nº guia, valores, vencimento, linha digitável; muda → `paga` |

### Regras de Status (transições válidas)

```
em_processamento → recebida          (webhook gov)
recebida        → conciliada         (ação do usuário)
recebida        → transmitida        (POST transmitir)
conciliada      → transmitida        (POST transmitir)
transmitida     → paga               (POST gerar-guia)
conciliada      → paga               (POST gerar-guia)
erro            → (qualquer)         (retificar — em desenvolvimento)
```

---

## 10. Utilitários (`src/lib/utils.ts`)

| Função | Descrição |
|--------|-----------|
| `cn(...classes)` | Combinação de classes com `clsx` + `tailwind-merge` |
| `formatCurrency(valor)` | Formata para R$ (BRL) |
| `formatPercentage(valor)` | Formata para % (valor/100) |
| `formatNumber(valor)` | Formata número com separador de milhar |
| `formatDate(data)` | Formata para dd/mm/aaaa |
| `formatDateShort(data)` | Formata para dd/Mes |
| `formatPeriod(periodo)` | Formata "2025-07" → "Jul/25" |
| `getScoreColor(score)` | Cor do score (verde/amarelo/laranja/vermelho) |
| `getScoreLabel(score)` | Label do score (Excelente/Bom/Atenção/Crítico) |
| `getStatusColor(status)` | Cor do badge de status (suporta 25+ statuses incluindo `transmitida`) |
| `getStatusLabel(status)` | Label em português do status |

---

## 11. Design System

### Paleta de Cores — Tons Suaves (Cores Oficiais do Governo Brasileiro)
Identidade visual inspirada no selo "Reforma Tributária do Consumo", com versões suaves e confortáveis:
- **Primary (Verde Musgo):** #2d6a4f / #52b788 (light) / #1b4332 (dark)
- **Accent (Dourado Suave):** #c9a227 / #a68520 (dark)
- **Info (Azul Aço):** #5b8db8 / #7ba8c7 (light)
- **Sidebar:** gradiente #1e3a5f → #162d4a (azul petróleo suave)
- **Background:** #f5f7f5 (fundo off-white com leve tom verde)
- **Card border:** #dce3dc (borda suave)
- **Success:** #3d8b5e / #52b788
- **Warning:** #d4943a / #e8b86d
- **Danger:** #c45c5c / #d47878
- **Cards:** bg-white com shadow-sm, hover com glow verde sutil
- **Logo Apura:** ícone teal #00A79D na sidebar com tagline dourada

### Cores de Status da Apuração

| Status | Cor Badge | Label |
|--------|-----------|-------|
| `recebida` | `bg-blue-100 text-blue-800` | Recebida |
| `em_processamento` | `bg-yellow-100 text-yellow-800` | Em Processamento |
| `conciliada` | `bg-green-100 text-green-800` | Conciliada |
| `transmitida` | `bg-indigo-100 text-indigo-800` | Transmitida |
| `paga` | `bg-emerald-100 text-emerald-800` | Paga |
| `erro` | (default) | Erro |

### Componentes Visuais
- **ScoreRing**: SVG animado com gradiente de cor por faixa
- **KPICard**: Card com ícone colorido, valor R$, variação %
- **Cards com borda lateral**: Prioridade/operação por cor
- **Badges**: Status/severidade com cores semânticas
- **Tabelas**: Cabeçalho slate-50, linhas hover slate-50, divisores
- **Gov Badge**: Badge amarelo oficial #FFCC00 na sidebar
- **Modal**: Overlay backdrop-blur, bordas arredondadas, footer com ações
- **Toast**: Fixed top-right, ícone + mensagem + botão fechar, auto-dismiss

### Animações
- `fade-in`: Entrada suave (translateY + opacity)
- `card-hover`: Elevação sutil no hover (box-shadow verde + translateY)
- `score-ring-animated`: Preenchimento do círculo de score
- `gov-gradient`: Gradiente verde → azul para backgrounds institucionais
- `gov-glow`: Glow verde sutil para elementos ativos

---

## 12. Navegação (Sidebar)

Ordem dos itens na sidebar:

| # | Rota | Label | Ícone |
|---|------|-------|-------|
| 1 | `/` | Visão Geral | `LayoutDashboard` |
| 2 | `/apuracao` | Apuração Assistida | `ClipboardCheck` |
| 3 | `/creditos-ibs-cbs` | Créditos IBS/CBS | `CreditCard` |
| 4 | `/documentos-fiscais` | Documentos Fiscais | `FileText` |
| 5 | `/fornecedores` | Fornecedores | `Building2` |
| 6 | `/oportunidades` | Oportunidades | `Target` |
| 7 | `/api-reforma` | API Reforma | `Code2` |

Módulos desabilitados temporariamente (comentados no código): Simulador, Compliance, Precificação.

---

## 13. Próximos Passos (Roadmap)

### Fase 1 — MVP (este protótipo) ✅
- [x] Visão Geral com KPIs financeiros
- [x] Central de Créditos IBS/CBS
- [x] Documentos Fiscais com divergências
- [x] Fornecedores com Score Fiscal
- [x] Oportunidades de recuperação
- [x] Simulador da Reforma
- [x] Compliance e Eventos
- [x] Precificação Tributária
- [x] API Reforma
- [x] **Apuração Assistida com transmissão e emissão**
- [x] Backend FastAPI com mock mode
- [x] Proxy Next.js → Backend
- [x] Client API tipado (api.ts)

### Fase 2 — Integração
- [ ] Conectar APIs reais de consulta NF-e
- [ ] OAuth Bearer token + mTLS (e-CNPJ) para API CBS da Receita Federal
- [ ] Autenticação por CNPJ
- [ ] Gestão multi-empresa
- [ ] Importação real de SPED/XML
- [ ] Webhooks reais do governo

### Fase 3 — Premium
- [ ] Painel do Contador (B2B multi-cliente)
- [ ] Auditoria preventiva em tempo real
- [ ] Notificações WebSocket
- [ ] Exportação PDF/Excel (guias de pagamento)
- [ ] Dark mode
- [ ] Funcionalidade de Retificação de apurações

---

## 14. Notas Técnicas

### Problema Conhecido: Turbopack no Windows
`next.config.ts` usa `turbopack: false` porque o Turbopack crasha no Windows com erro `range start index 18446744073709549176 out of range`. O build gera um warning `TS2559: Type 'false' has no properties in common with type 'TurbopackOptions'` que é esperado e inofensivo.

### Backend: models/__init__.py
O arquivo `app/models/__init__.py` **deve** importar todos os modelos. Se estiver vazio, `Base.metadata.create_all()` não cria nenhuma tabela porque o metadata fica vazio.

### Backend: Porta 8000 vs 8001
Em ambiente de desenvolvimento Windows, a porta 8000 pode ficar presa com processos zumbis. O padrão atual é usar **porta 8001**. Verifique `next.config.ts` para confirmar qual porta o proxy está apontando.

### Limite da API CBS (produção)
A API da Receita Federal para CBS permite apenas **2 consultas por dia por CNPJ**. O modo mock não tem essa limitação.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
