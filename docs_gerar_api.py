#!/usr/bin/env python3
"""
Gerador de documentacao tecnica da API Apuracao Assistida.
Gera um arquivo .docx profissional com toda a documentacao do microservico.

Uso:
    python docs_gerar_api.py

Saida:
    docs/API-Apuracao-Assistida.docx
"""

import os
import json
from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml

# ── Constants ────────────────────────────────────────────────────────────────
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs")
OUTPUT_FILE = os.path.join(OUTPUT_DIR, "API-Apuracao-Assistida.docx")

# Colors
HEADER_BG = "D6E4F0"       # Light blue for table headers
ROW_ALT_BG = "F2F7FC"       # Very light blue for alternating rows
PRIMARY_COLOR = RGBColor(0x1B, 0x43, 0x32)  # Dark green
ACCENT_COLOR = RGBColor(0xC9, 0xA2, 0x27)   # Gold
CODE_COLOR = RGBColor(0x33, 0x33, 0x33)     # Dark gray for code


# ── Helper Functions ──────────────────────────────────────────────────────────

def set_cell_shading(cell, color_hex: str):
    """Apply background shading to a table cell."""
    shading_elm = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading_elm)


def set_cell_text(cell, text: str, bold: bool = False, font_size: int = 9,
                  font_name: str = "Calibri", alignment=None, color=None):
    """Set text in a table cell with formatting."""
    cell.text = ""
    p = cell.paragraphs[0]
    if alignment:
        p.alignment = alignment
    run = p.add_run(text)
    run.font.size = Pt(font_size)
    run.font.name = font_name
    run.bold = bold
    if color:
        run.font.color.rgb = color
    # Reduce cell padding
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)


def add_table(doc, headers: list, rows: list, col_widths=None):
    """Create a formatted table with header shading."""
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Header row
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        set_cell_text(cell, header, bold=True, font_size=9, color=RGBColor(0xFF, 0xFF, 0xFF))
        set_cell_shading(cell, "4472C4")  # Blue header

    # Data rows
    for r_idx, row in enumerate(rows):
        for c_idx, value in enumerate(row):
            cell = table.rows[r_idx + 1].cells[c_idx]
            set_cell_text(cell, str(value))
            if r_idx % 2 == 1:
                set_cell_shading(cell, ROW_ALT_BG)

    # Set column widths if provided
    if col_widths:
        for row in table.rows:
            for i, width in enumerate(col_widths):
                row.cells[i].width = Cm(width)

    return table


def add_code_block(doc, code_text: str):
    """Add a monospaced code block."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.left_indent = Cm(1)
    # Add shading to the paragraph
    pPr = p._p.get_or_add_pPr()
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="F5F5F5"/>')
    pPr.append(shading)
    run = p.add_run(code_text)
    run.font.size = Pt(8)
    run.font.name = "Consolas"
    run.font.color.rgb = CODE_COLOR


def add_json_block(doc, data):
    """Add a formatted JSON code block."""
    json_str = json.dumps(data, indent=2, ensure_ascii=False)
    add_code_block(doc, json_str)


def add_page_break(doc):
    """Insert a page break."""
    doc.add_page_break()


def add_heading_styled(doc, text: str, level: int = 1):
    """Add a styled heading."""
    heading = doc.add_heading(text, level=level)
    for run in heading.runs:
        if level == 1:
            run.font.color.rgb = PRIMARY_COLOR
            run.font.size = Pt(18)
        elif level == 2:
            run.font.color.rgb = PRIMARY_COLOR
            run.font.size = Pt(14)
        elif level == 3:
            run.font.color.rgb = RGBColor(0x2D, 0x6A, 0x4F)
            run.font.size = Pt(12)
    return heading


# ── Cover Page ───────────────────────────────────────────────────────────────

def build_cover_page(doc):
    """Build the document cover page."""
    # Add spacing before title
    for _ in range(6):
        doc.add_paragraph()

    # Title
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("API Apuracao Assistida")
    run.font.size = Pt(36)
    run.font.color.rgb = PRIMARY_COLOR
    run.bold = True
    run.font.name = "Calibri"

    # Subtitle line 1
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Documentacao Tecnica")
    run.font.size = Pt(22)
    run.font.color.rgb = ACCENT_COLOR
    run.font.name = "Calibri"

    # Subtitle line 2
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Microservico de Apuracao Assistida -- Reforma Tributaria IBS/CBS")
    run.font.size = Pt(14)
    run.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
    run.font.name = "Calibri"

    # Separator
    for _ in range(4):
        doc.add_paragraph()

    # Metadata table
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Versao: 1.0.0")
    run.font.size = Pt(12)
    run.font.name = "Calibri"

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Data: 14/08/2026")
    run.font.size = Pt(12)
    run.font.name = "Calibri"

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Tecnologia: Python 3.14 + FastAPI + SQLAlchemy + Pydantic")
    run.font.size = Pt(12)
    run.font.name = "Calibri"

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("AUDITTI -- Solucoes em Inteligencia Tributaria")
    run.font.size = Pt(11)
    run.font.color.rgb = RGBColor(0x99, 0x99, 0x99)
    run.font.name = "Calibri"

    add_page_break(doc)


# ── Section 1: Visao Geral ───────────────────────────────────────────────────

def build_section_1(doc):
    add_heading_styled(doc, "1. Visao Geral", level=1)

    doc.add_paragraph(
        "A API Apuracao Assistida e um microservico backend desenvolvido em Python com FastAPI "
        "que implementa a logica de apuracao tributaria para a Reforma Tributaria Brasileira "
        "(IBS/CBS). O servico fornece endpoints RESTful para consulta de creditos, gestao de "
        "documentos fiscais, simulacao de cenarios tributarios e o fluxo completo de apuracao "
        "assistida junto ao governo federal."
    )

    doc.add_paragraph(
        "O microservico foi projetado para integracao com o frontend Next.js (portal Apura) "
        "atraves de proxy, e em producao comunica-se com a API do governo (CBS) utilizando "
        "certificacao mTLS (e-CNPJ) e OAuth Bearer tokens."
    )

    add_heading_styled(doc, "1.1 Arquitetura", level=2)

    doc.add_paragraph("Diagrama de comunicacao entre os componentes:")
    add_code_block(doc, """
  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
  │  Frontend    │     │  Next.js     │     │   FastAPI    │     │   Database   │
  │  (Next.js)   │────>│  Proxy       │────>│   Backend    │────>│  SQLite/PG  │
  │  :3000       │     │  :3000/api   │     │  :8001       │     │             │
  └──────────────┘     └──────────────┘     └──────┬───────┘     └──────────────┘
                                                   │
                                                   │  (Producao)
                                                   v
                                            ┌──────────────┐
                                            │  Gov CBS API │
                                            │  (mTLS/OAuth)│
                                            └──────────────┘""")

    add_heading_styled(doc, "1.2 Modo Mock", level=2)
    doc.add_paragraph(
        "O microservico opera em modo mock por padrao (MOCK_MODE=true). Neste modo, todos os "
        "endpoints retornam dados simulados realistas armazenados em memoria (app/mock/data.py) "
        "sem necessidade de banco de dados externo ou conexao com APIs governamentais. "
        "Isso permite desenvolvimento e demonstracao completas do frontend sem dependencias."
    )
    doc.add_paragraph(
        "O seed de dados mock (app/mock/seed.py) popula as tabelas do banco SQLite com os "
        "mesmos dados ao iniciar a aplicacao. Se os dados ja existem, o seed e ignorado."
    )

    add_heading_styled(doc, "1.3 Integracao com APIs Governamentais", level=2)
    doc.add_paragraph(
        "Em producao, o servico integra-se com as seguintes APIs:"
    )
    items = [
        "CBS API (Receita Federal): Consulta de creditos e debitos de IBS/CBS",
        "e-CNPJ: Certificado digital para autenticacao mTLS",
        "OAuth Bearer Token: Autorizacao de acesso a API do governo",
        "CST Table API (cff.svrs.rs.gov.br): Consulta de tabela de classificacao tributaria",
    ]
    for item in items:
        p = doc.add_paragraph(item, style="List Bullet")

    doc.add_paragraph(
        "Limite governamental: 2 consultas/dia por CNPJ. O sistema implementa controle "
        "de rate limiting (config.max_consultations_per_day) para respeitar este limite."
    )

    add_page_break(doc)


# ── Section 2: Stack Tecnica ─────────────────────────────────────────────────

def build_section_2(doc):
    add_heading_styled(doc, "2. Stack Tecnica", level=1)

    doc.add_paragraph("Tecnologias utilizadas no microservico:")
    doc.add_paragraph()

    headers = ["Tecnologia", "Versao", "Uso"]
    rows = [
        ["Python", "3.14", "Linguagem principal"],
        ["FastAPI", "0.115+", "Framework web async com OpenAPI"],
        ["SQLAlchemy", "2.x (async)", "ORM assincrono para banco de dados"],
        ["Pydantic", "2.x", "Validacao de schemas e serializacao"],
        ["SQLite + aiosqlite", "-", "Banco de dados em desenvolvimento (async)"],
        ["PostgreSQL + asyncpg", "-", "Banco de dados em producao (async)"],
        ["uvicorn", "-", "Servidor ASGI"],
        ["structlog", "-", "Logging estruturado"],
        ["python-docx", "-", "Geracao de documentos Word"],
        ["pydantic-settings", "-", "Configuracao via variaveis de ambiente"],
    ]
    add_table(doc, headers, rows, col_widths=[5, 3, 9])

    add_page_break(doc)


# ── Section 3: Como Executar ────────────────────────────────────────────────

def build_section_3(doc):
    add_heading_styled(doc, "3. Como Executar", level=1)

    add_heading_styled(doc, "3.1 Prerequisitos", level=2)
    items = [
        "Python 3.14 ou superior",
        "pip (gerenciador de pacotes Python)",
        "Git (para clonar o repositorio)",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_heading_styled(doc, "3.2 Instalacao", level=2)
    add_code_block(doc, """# Clonar o repositorio
git clone <repo-url>
cd msc-projeto-apuracao-assistida

# Criar ambiente virtual (opcional mas recomendado)
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
.venv\\Scripts\\activate     # Windows

# Instalar dependencias
pip install -r requirements.txt""")

    add_heading_styled(doc, "3.3 Execucao em Modo Mock", level=2)
    add_code_block(doc, """# Modo mock (padrao) - dados simulados
MOCK_MODE=true python -m uvicorn app.main:app --port 8001 --reload

# O servidor estara disponivel em:
# API:          http://localhost:8001
# Swagger UI:   http://localhost:8001/docs
# ReDoc:        http://localhost:8001/redoc
# OpenAPI JSON: http://localhost:8001/openapi.json""")

    add_heading_styled(doc, "3.4 Execucao em Modo Producao", level=2)
    add_code_block(doc, """# Modo producao - banco PostgreSQL real
MOCK_MODE=false \\
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/apuracao \\
GOV_BASE_URL=https://api.receitafederal.gov.br \\
GOV_CLIENT_ID=<client_id> \\
GOV_CLIENT_SECRET=<client_secret> \\
GOV_CERT_PATH=/path/to/cert.pem \\
GOV_KEY_PATH=/path/to/key.pem \\
python -m uvicorn app.main:app --port 8001 --host 0.0.0.0""")

    add_heading_styled(doc, "3.5 Documentacao Interativa", level=2)
    doc.add_paragraph("Apos iniciar o servidor, acesse:")
    doc.add_paragraph()
    add_code_block(doc, """Swagger UI:  http://localhost:8001/docs
ReDoc:       http://localhost:8001/redoc
OpenAPI:     http://localhost:8001/openapi.json""")

    add_page_break(doc)


# ── Section 4: Estrutura do Projeto ─────────────────────────────────────────

def build_section_4(doc):
    add_heading_styled(doc, "4. Estrutura do Projeto", level=1)

    doc.add_paragraph(
        "O projeto segue a arquitetura em camadas com separacao clara de responsabilidades:"
    )
    doc.add_paragraph()

    add_code_block(doc, """msc-projeto-apuracao-assistida/
+-- app/
|   +-- __init__.py
|   +-- main.py                # App FastAPI, routers, lifespan, CORS
|   +-- config.py              # Settings (Pydantic BaseSettings)
|   +-- database.py            # Engine async, session factory
|   +-- models/                # Modelos SQLAlchemy (11 tabelas)
|   |   +-- __init__.py        # Imports de todos os modelos
|   |   +-- base.py            # Base declarativa
|   |   +-- credito.py         # creditos
|   |   +-- documento_fiscal.py# documentos_fiscais
|   |   +-- fornecedor.py      # fornecedores
|   |   +-- oportunidade.py    # oportunidades
|   |   +-- simulacao.py      # simulacao_cenarios, precificacao
|   |   +-- evento_fiscal.py   # eventos_fiscais
|   |   +-- alerta_compliance.py # alertas_compliance
|   |   +-- webhook_event.py  # webhook_events
|   |   +-- cst_entry.py       # cst_cache
|   +-- schemas/               # Schemas Pydantic
|   |   +-- __init__.py
|   |   +-- common.py          # Enums, PaginatedResponse, ErrorResponse
|   |   +-- apuracao.py        # ApuracaoPeriod, ApuracaoItem, SolicitarApuracaoRequest
|   |   +-- credito.py         # CreditoIBS, CreditosConsultaResponse
|   |   +-- fornecedor.py      # Fornecedor, FornecedorScoreResponse
|   |   +-- documento_fiscal.py # DocumentoFiscal, Divergencia, Validacao
|   |   +-- simulacao.py       # SimulacaoCenario, SimulacaoReformaResponse
|   |   +-- oportunidade.py    # Oportunidade
|   |   +-- evento_fiscal.py  # EventoFiscal
|   |   +-- alerta_compliance.py # AlertaCompliance
|   |   +-- precificacao.py    # SimulacaoPrecificacao, PrecificacaoResponse
|   |   +-- kpi.py             # KPISummary
|   |   +-- cst.py             # CSTEntry
|   +-- routers/               # Endpoints FastAPI (12 routers)
|   |   +-- __init__.py
|   |   +-- health.py          # /api/v1/health
|   |   +-- kpi.py             # /api/v1/kpi
|   |   +-- creditos.py        # /api/v1/creditos/*
|   |   +-- fornecedores.py    # /api/v1/fornecedores/*
|   |   +-- documentos.py      # /api/v1/documentos/*
|   |   +-- simulacao.py       # /api/v1/simulacao/*
|   |   +-- oportunidades.py   # /api/v1/oportunidades
|   |   +-- eventos.py         # /api/v1/eventos
|   |   +-- compliance.py      # /api/v1/compliance/*
|   |   +-- precificacao.py    # /api/v1/precificacao
|   |   +-- apuracao.py        # /api/v1/apuracao/*
|   |   +-- webhook.py         # /api/v1/webhook/*
|   +-- services/              # Logica de negocio (camada de servico)
|   +-- repositories/          # Acesso a dados (camada de repositorio)
|   +-- integrations/          # Clientes externos (Gov API, CST)
|   |   +-- gov_client.py      # Cliente HTTP governo (mTLS)
|   |   +-- gov_token_manager.py # Gestor de tokens OAuth
|   |   +-- cst_cache.py       # Cache de tabela CST
|   +-- mock/                  # Dados simulados
|       +-- __init__.py
|       +-- data.py            # 14+ datasets mock realistas
|       +-- seed.py            # Seed do banco com dados mock
+-- requirements.txt
+-- .env                       # Variaveis de ambiente (nao versionado)
+-- README.md""")

    add_page_break(doc)


# ── Section 5: Configuracao ──────────────────────────────────────────────────

def build_section_5(doc):
    add_heading_styled(doc, "5. Configuracao", level=1)

    add_heading_styled(doc, "5.1 Variaveis de Ambiente", level=2)
    doc.add_paragraph(
        "A configuracao e gerenciada via Pydantic BaseSettings com suporte a arquivo .env:"
    )
    doc.add_paragraph()

    headers = ["Variavel", "Tipo", "Default", "Descricao"]
    rows = [
        ["APP_NAME", "str", "msc-projeto-apuracao-assistida", "Nome da aplicacao"],
        ["APP_VERSION", "str", "0.1.0", "Versao da API"],
        ["DEBUG", "bool", "True", "Modo debug (SQL echo)"],
        ["HOST", "str", "0.0.0.0", "Host de escuta"],
        ["PORT", "int", "8000", "Porta de escuta"],
        ["MOCK_MODE", "bool", "True", "Ativa dados simulados"],
        ["CORS_ORIGINS", "list[str]", "[localhost:3000, 3001]", "Origens CORS permitidas"],
        ["DATABASE_URL", "str", "sqlite+aiosqlite:///./data/apuracao.db", "URL do banco async"],
        ["GOV_BASE_URL", "str", "https://api.receitafederal.gov.br", "URL base API governo"],
        ["GOV_CLIENT_ID", "str", "", "Client ID OAuth governo"],
        ["GOV_CLIENT_SECRET", "str", "", "Client Secret OAuth governo"],
        ["GOV_CERT_PATH", "str", "", "Caminho certificado e-CNPJ"],
        ["GOV_KEY_PATH", "str", "", "Caminho chave privada e-CNPJ"],
        ["GOV_CA_BUNDLE_PATH", "str", "", "Caminho CA bundle mTLS"],
        ["CST_API_URL", "str", "https://cff.svrs.rs.gov.br/api/v1/consultas/classTrib", "URL API tabela CST"],
        ["CST_CACHE_TTL_HOURS", "int", "24", "TTL cache tabela CST (horas)"],
        ["WEBHOOK_TOKEN", "str", "", "Token validacao webhook"],
        ["WEBHOOK_SECRET", "str", "", "Secret assinatura webhook"],
        ["JWT_SECRET_KEY", "str", "change-me-in-production", "Chave secreta JWT"],
        ["JWT_ALGORITHM", "str", "HS256", "Algoritmo JWT"],
        ["JWT_EXPIRE_MINUTES", "int", "60", "Expiracao JWT (minutos)"],
        ["MAX_CONSULTATIONS_PER_DAY", "int", "2", "Limite consultas governo/CNPJ/dia"],
        ["DEFAULT_CNPJ", "str", "11222333000181", "CNPJ padrao para consultas"],
    ]
    add_table(doc, headers, rows, col_widths=[5.5, 1.5, 4.5, 5.5])

    add_heading_styled(doc, "5.2 Banco de Dados", level=2)
    doc.add_paragraph(
        "Em desenvolvimento, o sistema utiliza SQLite com driver assincrono aiosqlite. "
        "O arquivo do banco e criado automaticamente em ./data/apuracao.db. "
        "A factory de sessao async e configurada em database.py com autocommit ao final "
        "de cada request e rollback em caso de erro."
    )
    doc.add_paragraph(
        "Em producao, basta alterar DATABASE_URL para PostgreSQL com asyncpg: "
        "postgresql+asyncpg://user:pass@host:5432/apuracao"
    )

    add_page_break(doc)


# ── Section 6: Modelos de Dados ──────────────────────────────────────────────

def build_section_6(doc):
    add_heading_styled(doc, "6. Modelos de Dados (SQLAlchemy)", level=1)

    doc.add_paragraph(
        "O sistema utiliza 10 modelos SQLAlchemy mapeados para tabelas no banco de dados. "
        "Todos herdam da classe Base declarativa."
    )
    doc.add_paragraph()

    headers = ["Modelo", "Tabela", "Campos Principais", "Relacionamentos"]
    rows = [
        ["CreditoModel", "creditos", "id, documento, cnpj_emissor, ncm, valor_operacao, "
         "aliquota_ibs, valor_credito_ibs, aliquota_cbs, valor_credito_cbs, "
         "valor_total_credito, status, motivo_bloqueio, acoes (JSON)", "N/A"],
        ["DocumentoFiscalModel", "documentos_fiscais", "id, chave (unique), numero, serie, "
         "cnpj_emissor, cnpj_destinatario, cfop, ncm, cst, valor_total, "
         "valor_icms, valor_pis, valor_cofins, valor_ibs, valor_cbs, "
         "status, tipo_operacao, divergencias (JSON)", "N/A"],
        ["FornecedorModel", "fornecedores", "id, cnpj (unique), razao_social, nome_fantasia, "
         "uf, municipio, score_fiscal, total_credito_potencial, "
         "credito_bloqueado, credito_disponivel, pendencias, "
         "ultimos_12_meses (JSON), status_fornecedor", "N/A"],
        ["OportunidadeModel", "oportunidades", "id, tipo, titulo, descricao, valor_estimado, "
         "status, cnpj, prioridade, categoria, acoes (JSON)", "N/A"],
        ["SimulacaoCenarioModel", "simulacao_cenarios", "id, nome, descricao, "
         "tributacao_atual (JSON), tributacao_reforma (JSON), "
         "impacto_anual, impacto_percentual, margem_atual, margem_reforma", "N/A"],
        ["PrecificacaoModel", "precificacao", "id, produto, ncm, custo, margem_atual, "
         "preco_atual, encargos_tributos_atual, encargos_tributos_reforma, "
         "margem_reforma, preco_sugerido, impacto_no_preco", "N/A"],
        ["EventoFiscalModel", "eventos_fiscais", "id, tipo, descricao, status, cnpj, "
         "data_criacao, data_transmissao, protocolo, valor, responsavel", "N/A"],
        ["AlertaComplianceModel", "alertas_compliance", "id, tipo, titulo, descricao, "
         "severidade, data, lido (bool), modulo, acao_recomendada", "N/A"],
        ["WebhookEventModel", "webhook_events", "id, cnpj, tiquete, payload (JSON), "
         "processed (bool), error, received_at", "N/A"],
        ["CSTEntryModel", "cst_cache", "codigo (PK), descricao, grupo, "
         "ibs_aplicavel (bool), cbs_aplicavel (bool), updated_at", "N/A"],
    ]
    add_table(doc, headers, rows, col_widths=[3.5, 3, 7.5, 3])

    add_page_break(doc)


# ── Section 7: Schemas Pydantic ─────────────────────────────────────────────

def build_section_7(doc):
    add_heading_styled(doc, "7. Schemas Pydantic", level=1)

    doc.add_paragraph(
        "Os schemas Pydantic definem a estrutura de entrada e saida de dados da API. "
        "Incluem modelos de request/response e enums de status."
    )
    doc.add_paragraph()

    # ── StatusApuracao ──
    add_heading_styled(doc, "7.1 Enum: StatusApuracao", level=2)
    headers = ["Valor", "Descricao"]
    rows = [
        ["recebida", "Apuracao recebida, aguardando processamento"],
        ["em_processamento", "Em processamento pelo sistema"],
        ["conciliada", "Valores conciliados com governo"],
        ["transmitida", "Transmitida ao governo"],
        ["paga", "Guia gerada e pagamento realizado"],
        ["erro", "Erro no processamento"],
    ]
    add_table(doc, headers, rows, col_widths=[5, 12])

    doc.add_paragraph()

    # ── TipoApuracaoItem ──
    add_heading_styled(doc, "7.2 Enum: TipoApuracaoItem", level=2)
    headers = ["Valor", "Descricao"]
    rows = [
        ["debito", "Debito de IBS/CBS sobre vendas"],
        ["credito", "Credito de IBS/CBS sobre compras"],
        ["pagamento", "Pagamento de guia IBS/CBS"],
    ]
    add_table(doc, headers, rows, col_widths=[5, 12])

    doc.add_paragraph()

    # ── ApuracaoPeriod ──
    add_heading_styled(doc, "7.3 Schema: ApuracaoPeriod", level=2)
    headers = ["Campo", "Tipo", "Descricao"]
    rows = [
        ["periodo", "str", "Periodo de apuracao (YYYY-MM)"],
        ["cnpj", "str", "CNPJ do contribuinte"],
        ["totalDebitosIBS", "float", "Total de debitos IBS"],
        ["totalCreditosIBS", "float", "Total de creditos IBS"],
        ["totalDebitosCBS", "float", "Total de debitos CBS"],
        ["totalCreditosCBS", "float", "Total de creditos CBS"],
        ["saldoIBS", "float", "Saldo IBS (debitos - creditos)"],
        ["saldoCBS", "float", "Saldo CBS (debitos - creditos)"],
        ["totalPagamentos", "float", "Total de pagamentos realizados"],
        ["statusApuracao", "StatusApuracao", "Status atual da apuracao"],
        ["dataRecebimento", "str?", "Data de recebimento (ISO 8601)"],
        ["dataConciliacao", "str?", "Data de conciliacao (ISO 8601)"],
    ]
    add_table(doc, headers, rows, col_widths=[4, 2.5, 10.5])

    doc.add_paragraph()

    # ── ApuracaoItem ──
    add_heading_styled(doc, "7.4 Schema: ApuracaoItem", level=2)
    headers = ["Campo", "Tipo", "Descricao"]
    rows = [
        ["id", "str", "Identificador unico (APU-XXX)"],
        ["periodo", "str", "Periodo de referencia (YYYY-MM)"],
        ["tipo", "TipoApuracaoItem", "Tipo: debito, credito ou pagamento"],
        ["documento", "str", "Numero do documento fiscal"],
        ["cfop", "str", "CFOP da operacao"],
        ["ncm", "str", "Codigo NCM do produto"],
        ["descricaoNCM", "str", "Descricao do NCM"],
        ["cnpjContraparte", "str", "CNPJ da contraparte"],
        ["nomeContraparte", "str", "Nome da contraparte"],
        ["valorOperacao", "float", "Valor da operacao (R$)"],
        ["aliquotaIBS", "float", "Aliquota IBS (%)"],
        ["valorIBS", "float", "Valor IBS (R$)"],
        ["aliquotaCBS", "float", "Aliquota CBS (%)"],
        ["valorCBS", "float", "Valor CBS (R$)"],
        ["dataReferencia", "str", "Data de referencia"],
    ]
    add_table(doc, headers, rows, col_widths=[4, 3, 10])

    doc.add_paragraph()

    # ── ApuracaoResumo ──
    add_heading_styled(doc, "7.5 Schema: ApuracaoResumo", level=2)
    headers = ["Campo", "Tipo", "Descricao"]
    rows = [
        ["periodos", "List[ApuracaoPeriod]", "Lista de periodos de apuracao"],
        ["detalhes", "List[ApuracaoItem]", "Lista de itens detalhados"],
        ["divergencias", "List[dict]", "Lista de divergencias encontradas"],
    ]
    add_table(doc, headers, rows, col_widths=[4, 4, 9])

    doc.add_paragraph()

    # ── SolicitarApuracaoRequest ──
    add_heading_styled(doc, "7.6 Schema: SolicitarApuracaoRequest", level=2)
    headers = ["Campo", "Tipo", "Default", "Descricao"]
    rows = [
        ["cnpj", "str", '"11222333000181"', "CNPJ do contribuinte"],
        ["periodo", "str", '""', "Periodo de apuracao (YYYY-MM)"],
        ["descricao", "str", '""', "Descricao opcional"],
    ]
    add_table(doc, headers, rows, col_widths=[3.5, 1.5, 3.5, 8.5])

    doc.add_paragraph()

    # ── Schemas comuns ──
    add_heading_styled(doc, "7.7 Schemas Auxiliares", level=2)
    headers = ["Schema", "Campos", "Descricao"]
    rows = [
        ["PaginatedResponse[T]", "items: List[T], total, page, page_size, total_pages",
         "Resposta paginada generica"],
        ["ErrorResponse", "detail: str, code: str?",
         "Resposta de erro padronizada"],
        ["ChartDataPoint", "name: str, valor: float, quantidade: int?",
         "Ponto de dados para graficos"],
        ["KPISummary", "oportunidadesIdentificadas, creditosDisponiveis, "
         "aguardandoFornecedor, divergenciasRisco",
         "Resumo dos 4 KPIs financeiros"],
    ]
    add_table(doc, headers, rows, col_widths=[4, 6, 7])

    add_page_break(doc)


# ── Section 8: Endpoints da API ─────────────────────────────────────────────

def build_section_8(doc):
    add_heading_styled(doc, "8. Endpoints da API", level=1)

    doc.add_paragraph(
        "Todos os endpoints estao sob o prefixo /api/v1. A documentacao interativa "
        "(Swagger) esta disponivel em /docs e a documentacao estatica (ReDoc) em /redoc."
    )
    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/health
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.1 GET /api/v1/health", level=2)
    doc.add_paragraph("Health check do servico. Retorna status operacional, versao e modo mock.")
    add_heading_styled(doc, "Resposta:", level=3)
    add_json_block(doc, {
        "status": "ok",
        "version": "0.1.0",
        "mock_mode": True
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/kpi
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.2 GET /api/v1/kpi", level=2)
    doc.add_paragraph("Retorna o resumo dos 4 KPIs financeiros do dashboard principal.")
    add_heading_styled(doc, "Resposta:", level=3)
    add_json_block(doc, {
        "oportunidadesIdentificadas": 184320.0,
        "creditosDisponiveis": 72430.0,
        "aguardandoFornecedor": 41200.0,
        "divergenciasRisco": 70690.0
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/creditos/consultar
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.3 GET /api/v1/creditos/consultar", level=2)
    doc.add_paragraph("Consulta de creditos IBS/CBS com filtros opcionais.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Obrigatorio", "Descricao"]
    rows = [
        ["cnpj", "str", "Nao", "CNPJ do destinatario"],
        ["dataInicio", "str", "Nao", "Data inicio (YYYY-MM)"],
        ["dataFim", "str", "Nao", "Data fim (YYYY-MM)"],
        ["status", "str", "Nao", "Status do credito"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 2.5, 10])
    doc.add_paragraph()
    add_heading_styled(doc, "Response Model: CreditosConsultaResponse", level=3)
    add_json_block(doc, {
        "creditos": [
            {
                "id": "CRD-001",
                "documento": "NF-e 001234",
                "cnpjEmissor": "12345678000195",
                "nomeEmissor": "Tech Distribuidora Ltda",
                "ncm": "8471.30.12",
                "valorOperacao": 45000,
                "aliquotaIBS": 4.5,
                "valorCreditoIBS": 2025,
                "aliquotaCBS": 1.5,
                "valorCreditoCBS": 675,
                "valorTotalCredito": 2700,
                "status": "disponivel",
                "dataEmissao": "2025-08-15"
            }
        ],
        "total": 14042.0,
        "status": "ok"
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/creditos/{credito_id}
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.4 GET /api/v1/creditos/{credito_id}", level=2)
    doc.add_paragraph("Retorna os detalhes de um credito especifico pelo ID.")
    add_heading_styled(doc, "Path Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [["credito_id", "str", "ID do credito (ex: CRD-001)"]]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/fornecedores
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.5 GET /api/v1/fornecedores", level=2)
    doc.add_paragraph("Lista fornecedores com paginacao e filtros.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Default", "Descricao"]
    rows = [
        ["uf", "str", "None", "Filtrar por UF"],
        ["score_min", "int", "None", "Score fiscal minimo"],
        ["page", "int", "1", "Numero da pagina"],
        ["page_size", "int", "50", "Itens por pagina (1-100)"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 1.5, 11])
    doc.add_paragraph()
    add_heading_styled(doc, "Response Model: PaginatedResponse[Fornecedor]", level=3)
    add_json_block(doc, {
        "items": [{
            "id": "FOR-001",
            "cnpj": "12345678000195",
            "razaoSocial": "Tech Distribuidora Comercial Ltda",
            "nomeFantasia": "TechDist",
            "uf": "SP",
            "scoreFiscal": 95,
            "totalCreditoPotencial": 185000,
            "creditoBloqueado": 0,
            "creditoDisponivel": 185000,
            "pendencias": 0,
            "statusFornecedor": "ativo",
            "ultimaCompra": "2025-12-10"
        }],
        "total": 6,
        "page": 1,
        "page_size": 50,
        "total_pages": 1
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/fornecedores/score
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.6 GET /api/v1/fornecedores/score", level=2)
    doc.add_paragraph("Consulta o score fiscal de um fornecedor especifico por CNPJ.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Obrigatorio", "Descricao"]
    rows = [["cnpj", "str", "Sim", "CNPJ do fornecedor"]]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])
    doc.add_paragraph()
    add_heading_styled(doc, "Response Model: FornecedorScoreResponse", level=3)
    add_json_block(doc, {
        "fornecedor": {
            "id": "FOR-001",
            "cnpj": "12345678000195",
            "razaoSocial": "Tech Distribuidora Comercial Ltda",
            "scoreFiscal": 95,
            "creditoDisponivel": 185000
        },
        "score": 95,
        "nivel": "Excelente",
        "creditosBloqueados": 0
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/documentos
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.7 GET /api/v1/documentos", level=2)
    doc.add_paragraph("Lista documentos fiscais com paginacao e filtros.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Default", "Descricao"]
    rows = [
        ["cnpj", "str", "None", "CNPJ do emissor"],
        ["status", "str", "None", "Status do documento"],
        ["tipo", "str", "None", "Tipo de operacao"],
        ["page", "int", "1", "Numero da pagina"],
        ["page_size", "int", "50", "Itens por pagina (1-100)"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 1.5, 11])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/documentos/{doc_id}
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.8 GET /api/v1/documentos/{doc_id}", level=2)
    doc.add_paragraph("Retorna os detalhes de um documento fiscal especifico.")
    add_heading_styled(doc, "Path Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [["doc_id", "str", "ID do documento (ex: DOC-001)"]]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # POST /api/v1/documentos/validar
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.9 POST /api/v1/documentos/validar", level=2)
    doc.add_paragraph("Valida um documento fiscal pela chave de acesso NF-e (44 digitos).")
    add_heading_styled(doc, "Request Body: DocumentoValidacaoRequest", level=3)
    add_json_block(doc, {"chave": "43250812345678000195550010000123401000123456"})
    add_heading_styled(doc, "Resposta:", level=3)
    add_json_block(doc, {
        "valido": False,
        "documento": {
            "id": "DOC-001",
            "chave": "43250812345678000195550010000123401000123456",
            "numero": "0001234",
            "status": "divergente",
            "valorTotal": 45000
        },
        "divergencias": [
            {
                "tipo": "aliquota_incorreta",
                "descricao": "Aliquota do ICMS diverge da tabela interna para o NCM informado",
                "severidade": "alta",
                "impactoFinanceiro": 2250,
                "campo": "vICMS",
                "valorEsperado": "R$ 10.350,00",
                "valorEncontrado": "R$ 8.100,00"
            }
        ],
        "impacto": 2250.0
    })

    add_page_break(doc)

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/oportunidades
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.10 GET /api/v1/oportunidades", level=2)
    doc.add_paragraph("Lista oportunidades de recuperacao tributaria com filtros.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [
        ["tipo", "str", "Tipo da oportunidade"],
        ["prioridade", "str", "Nivel de prioridade (baixa, media, alta, critica)"],
        ["status", "str", "Status da oportunidade"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/simulacao/reforma
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.11 GET /api/v1/simulacao/reforma", level=2)
    doc.add_paragraph("Simulacao comparativa do cenario atual vs. reforma tributaria.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [
        ["cnpj", "str", "CNPJ para filtro"],
        ["cenario", "str", "Filtro por nome do cenario"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])
    doc.add_paragraph()
    add_heading_styled(doc, "Response Model: SimulacaoReformaResponse", level=3)
    add_json_block(doc, {
        "cenarios": [
            {
                "id": "SIM-001",
                "nome": "Cenario Atual vs. Reforma - Linha de Eletronicos",
                "tributacaoAtual": {"icms": 18, "pis": 1.65, "cofins": 7.6, "ipi": 15, "total": 42.25},
                "tributacaoReforma": {"ibs": 4.5, "cbs": 1.5, "iss": 0, "ipi": 15, "total": 21},
                "impactoAnual": 385000,
                "impactoPercentual": -50.3,
                "margemAtual": 12.5,
                "margemReforma": 25.2
            }
        ],
        "impactoTotal": 479000
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/simulacao/precificacao
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.12 GET /api/v1/simulacao/precificacao", level=2)
    doc.add_paragraph("Simulacao de precificacao com impacto da reforma por produto.")
    add_heading_styled(doc, "Response Model: PrecificacaoResponse", level=3)
    add_json_block(doc, {
        "produtos": [
            {
                "produto": "Notebook Empresarial 15\"",
                "ncm": "8471.30.12",
                "custo": 3200,
                "margemAtual": 12.5,
                "precoAtual": 3657.14,
                "encargosTributosAtual": 42.25,
                "encargosTributosReforma": 21.0,
                "margemReforma": 25.2,
                "precoSugerido": 4276.73,
                "impactoNoPreco": 16.9
            }
        ],
        "summary": {
            "produtosAnalisados": 6,
            "margemAtualMedia": 23.5,
            "margemReformaMedia": 31.23,
            "impactoMedio": 11.2
        }
    })

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/eventos
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.13 GET /api/v1/eventos", level=2)
    doc.add_paragraph("Lista eventos fiscais com filtros.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [
        ["cnpj", "str", "CNPJ do contribuinte"],
        ["status", "str", "Status do evento"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/compliance/alertas
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.14 GET /api/v1/compliance/alertas", level=2)
    doc.add_paragraph("Lista alertas de compliance com filtros.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [
        ["severidade", "str", "Severidade (info, aviso, atencao, critico)"],
        ["modulo", "str", "Modulo de origem"],
        ["lido", "bool", "Filtrar por status de leitura"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # PATCH /api/v1/compliance/alertas/{alerta_id}/ler
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.15 PATCH /api/v1/compliance/alertas/{alerta_id}/ler", level=2)
    doc.add_paragraph("Marca um alerta como lido.")
    add_heading_styled(doc, "Resposta:", level=3)
    add_json_block(doc, {"ok": True})

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/precificacao
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.16 GET /api/v1/precificacao", level=2)
    doc.add_paragraph("Retorna analise de precificacao com impacto da reforma por produto.")
    doc.add_paragraph("Mesmo conteudo do GET /api/v1/simulacao/precificacao, rota dedicada.")

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/apuracao
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.17 GET /api/v1/apuracao", level=2)
    doc.add_paragraph("Retorna o resumo completo de apuracao: periodos, detalhes e divergencias.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [
        ["cnpj", "str", "CNPJ do contribuinte"],
        ["periodo", "str", "Periodo no formato YYYY-MM"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])
    doc.add_paragraph()
    add_heading_styled(doc, "Response Model: ApuracaoResumo", level=3)
    add_json_block(doc, {
        "periodos": [
            {
                "periodo": "2025-07",
                "cnpj": "11222333000181",
                "totalDebitosIBS": 42850.0,
                "totalCreditosIBS": 18500.0,
                "totalDebitosCBS": 14280.0,
                "totalCreditosCBS": 6170.0,
                "saldoIBS": 24350.0,
                "saldoCBS": 8110.0,
                "totalPagamentos": 32460.0,
                "statusApuracao": "paga",
                "dataRecebimento": "2025-08-02T10:15:00Z",
                "dataConciliacao": "2025-08-05T14:30:00Z"
            }
        ],
        "detalhes": [
            {
                "id": "APU-001",
                "periodo": "2025-07",
                "tipo": "debito",
                "documento": "NF-e 0078101",
                "cfop": "5102",
                "ncm": "8471.30.12",
                "descricaoNCM": "Maquinas automaticas de processamento de dados, portateis",
                "cnpjContraparte": "99887766000155",
                "nomeContraparte": "Cliente Alpha Ltda",
                "valorOperacao": 320000.0,
                "aliquotaIBS": 4.5,
                "valorIBS": 14400.0,
                "aliquotaCBS": 1.5,
                "valorCBS": 4800.0,
                "dataReferencia": "2025-07-15"
            }
        ],
        "divergencias": []
    })

    add_page_break(doc)

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/apuracao/detalhes
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.18 GET /api/v1/apuracao/detalhes", level=2)
    doc.add_paragraph("Retorna os itens detalhados de um periodo especifico, filtravel por tipo.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Obrigatorio", "Descricao"]
    rows = [
        ["periodo", "str", "Sim", "Periodo no formato YYYY-MM"],
        ["tipo", "str", "Nao", "Tipo do item (debito, credito, pagamento)"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 2.5, 10])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # GET /api/v1/webhook/events
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.19 GET /api/v1/webhook/events", level=2)
    doc.add_paragraph("Lista eventos recebidos via webhook do governo.")
    add_heading_styled(doc, "Query Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Default", "Descricao"]
    rows = [
        ["cnpj", "str", "None", "Filtrar por CNPJ"],
        ["limit", "int", "50", "Numero maximo de eventos (1-200)"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 1.5, 11])

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # POST /api/v1/webhook/gov
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.20 POST /api/v1/webhook/gov", level=2)
    doc.add_paragraph("Endpoint para receber callbacks assincronos da API do governo CBS.")
    add_heading_styled(doc, "Request Body: (JSON dinamico)", level=3)
    add_json_block(doc, {
        "cnpj": "11222333000181",
        "tiquete": "TQT-A1B2C3D4",
        "status": "processado",
        "dados": {"creditos": 18500, "debitos": 42850}
    })
    add_heading_styled(doc, "Resposta:", level=3)
    add_json_block(doc, {"received": True, "id": "WHK-E5F6G7H8"})

    add_page_break(doc)

    # ═══════════════════════════════════════════════════════════════════
    # POST /api/v1/apuracao/solicitar  (KEY ENDPOINT)
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.21 POST /api/v1/apuracao/solicitar", level=2)
    p = doc.add_paragraph()
    run = p.add_run("IMPORTANTE: ")
    run.bold = True
    run.font.color.rgb = RGBColor(0xC4, 0x5C, 0x5C)
    p.add_run(
        "Endpoint principal para iniciar uma apuracao. Cria um novo periodo com tiquete "
        "de rastreamento. Verifica se ja existe apuracao para o mesmo periodo/CNPJ."
    )

    add_heading_styled(doc, "Request Body: SolicitarApuracaoRequest", level=3)
    add_json_block(doc, {
        "cnpj": "11222333000181",
        "periodo": "2026-01",
        "descricao": "Apuracao janeiro 2026"
    })

    add_heading_styled(doc, "Resposta (sucesso):", level=3)
    add_json_block(doc, {
        "ok": True,
        "tiquete": "TQT-A1B2C3D4",
        "periodo": "2026-01",
        "status": "em_processamento"
    })

    add_heading_styled(doc, "Resposta (erro - ja existe):", level=3)
    add_json_block(doc, {
        "ok": False,
        "error": "Apuracao ja existe para este periodo"
    })

    add_heading_styled(doc, "Regras de Negocio:", level=3)
    items = [
        "Gera tiquete unico no formato TQT-XXXXXXXX (8 caracteres alfanumericos)",
        "Cria periodo com status 'em_processamento' e data de recebimento atual",
        "Todos os saldos iniciam em 0 (zero)",
        "Recusa se ja existir apuracao para o mesmo periodo + CNPJ",
        "Em modo mock, adiciona o periodo na lista em memoria (APURACAO_PERIODOS)",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # POST /api/v1/apuracao/{periodo}/transmitir  (KEY ENDPOINT)
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.22 POST /api/v1/apuracao/{periodo}/transmitir", level=2)
    p = doc.add_paragraph()
    run = p.add_run("IMPORTANTE: ")
    run.bold = True
    run.font.color.rgb = RGBColor(0xC4, 0x5C, 0x5C)
    p.add_run(
        "Transmite a apuracao confirmada ao governo. Somente periodos com status "
        "'recebida' ou 'conciliada' podem ser transmitidos."
    )

    add_heading_styled(doc, "Path Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [["periodo", "str", "Periodo no formato YYYY-MM"]]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    add_heading_styled(doc, "Resposta (sucesso):", level=3)
    add_json_block(doc, {
        "ok": True,
        "periodo": "2025-11",
        "status": "transmitida",
        "timestamp": "2026-01-15T10:30:00+00:00"
    })

    add_heading_styled(doc, "Resposta (erro - status invalido):", level=3)
    add_json_block(doc, {
        "ok": False,
        "error": "Periodo 2025-10 nao pode ser transmitido (status: em_processamento)"
    })

    add_heading_styled(doc, "Resposta (erro - nao encontrado):", level=3)
    add_json_block(doc, {
        "ok": False,
        "error": "Periodo 2099-01 nao encontrado"
    })

    add_heading_styled(doc, "Regras de Negocio:", level=3)
    items = [
        "Apenas periodos com status 'recebida' ou 'conciliada' podem ser transmitidos",
        "Ao transmitir, o status muda para 'transmitida'",
        "Retorna timestamp UTC da transmissao",
        "Em modo mock, altera o status na lista em memoria",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    doc.add_paragraph()

    # ═══════════════════════════════════════════════════════════════════
    # POST /api/v1/apuracao/{periodo}/gerar-guia  (KEY ENDPOINT)
    # ═══════════════════════════════════════════════════════════════════
    add_heading_styled(doc, "8.23 POST /api/v1/apuracao/{periodo}/gerar-guia", level=2)
    p = doc.add_paragraph()
    run = p.add_run("IMPORTANTE: ")
    run.bold = True
    run.font.color.rgb = RGBColor(0xC4, 0x5C, 0x5C)
    p.add_run(
        "Gera guia de pagamento para o periodo. Somente periodos com status "
        "'transmitida', 'conciliada' ou 'paga' permitem gerar guia."
    )

    add_heading_styled(doc, "Path Parameters:", level=3)
    headers = ["Parametro", "Tipo", "Descricao"]
    rows = [["periodo", "str", "Periodo no formato YYYY-MM"]]
    add_table(doc, headers, rows, col_widths=[3, 1.5, 12.5])

    add_heading_styled(doc, "Resposta (sucesso):", level=3)
    add_json_block(doc, {
        "ok": True,
        "periodo": "2025-09",
        "guia": "GUIA-2025-09-384729",
        "valorIBS": 28000.0,
        "valorCBS": 9330.0,
        "valorTotal": 37330.0,
        "vencimento": "2026-02-20",
        "linhaDigitavel": "85823847292025090000",
        "status": "paga"
    })

    add_heading_styled(doc, "Resposta (erro - status invalido):", level=3)
    add_json_block(doc, {
        "ok": False,
        "error": "Periodo 2025-10 nao permite gerar guia (status: em_processamento)"
    })

    add_heading_styled(doc, "Regras de Negocio:", level=3)
    items = [
        "Apenas periodos com status 'transmitida', 'conciliada' ou 'paga' permitem guia",
        "Valor total = saldoIBS + saldoCBS do periodo",
        "Gera numero de guia no formato GUIA-YYYY-MM-XXXXXX (6 digitos aleatorios)",
        "Gera linha digitavel para pagamento bancario",
        "Vencimento mock: dia 20 do mes seguinte ao periodo",
        "Ao gerar guia, status muda para 'paga' e totalPagamentos e atualizado",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_page_break(doc)


# ── Section 9: Fluxo de Apuracao ─────────────────────────────────────────────

def build_section_9(doc):
    add_heading_styled(doc, "9. Fluxo de Apuracao (Apuracao Assistida)", level=1)

    doc.add_paragraph(
        "O fluxo de apuracao assistida implementa o ciclo completo de apuracao tributaria, "
        "desde a solicitacao ate o pagamento. O diagrama abaixo ilustra o fluxo:"
    )
    doc.add_paragraph()

    add_code_block(doc, """
  ┌──────────────┐
  │   Solicitar   │  POST /api/v1/apuracao/solicitar
  │   Apuracao    │  → status: em_processamento
  └──────┬───────┘
         │
         v
  ┌──────────────┐
  │   Recebida    │  (automatico ou webhook governo)
  └──────┬───────┘
         │
         v
  ┌──────────────┐
  │   Conciliada  │  (conciliacao de creditos/debitos)
  └──────┬───────┘
         │
         v
  ┌──────────────┐
  │  Transmitida │  POST /api/v1/apuracao/{periodo}/transmitir
  └──────┬───────┘
         │
         v
  ┌──────────────┐
  │     Paga      │  POST /api/v1/apuracao/{periodo}/gerar-guia
  └──────────────┘
         │
  ┌──────┴───────┐
  │    Erro      │  (qualquer etapa pode falhar → status: erro)
  └──────────────┘""")

    add_heading_styled(doc, "9.1 Tabela de Transicoes de Status", level=2)
    doc.add_paragraph(
        "Transicoes validas entre os estados da apuracao:"
    )
    doc.add_paragraph()

    headers = ["Status Atual", "Status Destino", "Endpoint / Condicao", "Descricao"]
    rows = [
        ["-", "em_processamento", "POST /apuracao/solicitar", "Nova apuracao criada"],
        ["em_processamento", "recebida", "Webhook governo", "Dados recebidos do CBS"],
        ["em_processamento", "conciliada", "Processamento interno", "Creditos conciliados"],
        ["recebida", "transmitida", "POST /apuracao/{p}/transmitir", "Transmitida ao governo"],
        ["conciliada", "transmitida", "POST /apuracao/{p}/transmitir", "Transmitida ao governo"],
        ["transmitida", "paga", "POST /apuracao/{p}/gerar-guia", "Guia gerada e paga"],
        ["conciliada", "paga", "POST /apuracao/{p}/gerar-guia", "Guia gerada diretamente"],
        ["paga", "paga", "POST /apuracao/{p}/gerar-guia", "Segunda guia (mesmo periodo)"],
        ["*", "erro", "Erro no processamento", "Falha em qualquer etapa"],
    ]
    add_table(doc, headers, rows, col_widths=[3.5, 3, 5.5, 5])

    add_heading_styled(doc, "9.2 Regras por Endpoint", level=2)

    add_heading_styled(doc, "Solicitar Apuracao", level=3)
    items = [
        "Nao permite duplicidade: mesmo periodo + CNPJ = erro",
        "Gera tiquete para rastreamento",
        "Salvos iniciais zerados; status = em_processamento",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_heading_styled(doc, "Transmitir Apuracao", level=3)
    items = [
        "Status validos para transmissao: recebida, conciliada",
        "Status invalidos retornam erro com detalhes",
        "Timestamp registrado na resposta",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_heading_styled(doc, "Gerar Guia de Pagamento", level=3)
    items = [
        "Status validos: transmitida, conciliada, paga",
        "Calcula valor = saldoIBS + saldoCBS",
        "Gera numero de guia e linha digitavel",
        "Vencimento: 20 do mes seguinte ao periodo",
        "Atualiza totalPagamentos e muda status para paga",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_page_break(doc)


# ── Section 10: Mock Data ────────────────────────────────────────────────────

def build_section_10(doc):
    add_heading_styled(doc, "10. Dados Mock", level=1)

    doc.add_paragraph(
        "O sistema inclui um conjunto abrangente de dados simulados realistas que replica "
        "exatamente os dados do frontend (mock-data.ts). Os dados estao em app/mock/data.py "
        "e sao semeados no banco via app/mock/seed.py."
    )
    doc.add_paragraph()

    add_heading_styled(doc, "10.1 Datasets Disponiveis", level=2)
    headers = ["Dataset", "Variavel", "Registros", "Conteudo"]
    rows = [
        ["KPI Summary", "KPI_SUMMARY", "1 objeto", "4 KPIs financeiros"],
        ["Creditos IBS", "CREDITOS_IBS", "8 registros", "Creditos com 4 status diferentes"],
        ["Fornecedores", "FORNECEDORES", "6 registros", "Scores de 20 a 95, 6 UFs"],
        ["Documentos Fiscais", "DOCUMENTOS_FISCAIS", "8 registros", "Com 1-3 divergencias cada"],
        ["Oportunidades", "OPORTUNIDADES", "6 registros", "R$ 8.5k a R$ 120k"],
        ["Simulacao Cenarios", "SIMULACAO_CENARIOS", "3 cenarios", "Eletronicos, Alimenticios, Servicos"],
        ["Precificacao", "SIMULACAO_PRECIFICACAO", "6 produtos", "Margens e precos"],
        ["Eventos Fiscais", "EVENTOS_FISCAIS", "5 eventos", "5 status diferentes"],
        ["Alertas Compliance", "ALERTAS_COMPLIANCE", "8 alertas", "4 severidades, 7 modulos"],
        ["Historico Mensal", "HISTORICO_MENSAL", "12 pontos", "Jan/25 a Dez/25"],
        ["Distribuicao NCM", "DISTRIBUICAO_POR_NCM", "6 categorias", "Grafico de pizza"],
        ["Distribuicao UF", "DISTRIBUICAO_POR_UF", "6 estados", "Distribuicao geografica"],
        ["Tendencia Credito", "TENDENCIA_CREDITO", "12 pontos", "Evolucao de creditos"],
        ["Apuracao Periodos", "APURACAO_PERIODOS", "6 periodos", "Jul-Dez/2025"],
        ["Apuracao Detalhes", "APURACAO_DETALHES", "18 itens", "3 itens por periodo (debito+credito+pagamento)"],
    ]
    add_table(doc, headers, rows, col_widths=[3.5, 4, 2.5, 7])

    add_heading_styled(doc, "10.2 APURACAO_PERIODOS", level=2)
    doc.add_paragraph("6 periodos de apuracao (Julho-Dezembro 2025) para CNPJ 11222333000181:")
    doc.add_paragraph()

    headers = ["Periodo", "Saldo IBS", "Saldo CBS", "Pagamentos", "Status"]
    rows = [
        ["2025-07", "R$ 24.350", "R$ 8.110", "R$ 32.460", "paga"],
        ["2025-08", "R$ 28.900", "R$ 9.640", "R$ 38.540", "paga"],
        ["2025-09", "R$ 28.000", "R$ 9.330", "R$ 37.330", "conciliada"],
        ["2025-10", "R$ 31.500", "R$ 10.500", "R$ 0", "em_processamento"],
        ["2025-11", "R$ 33.600", "R$ 11.200", "R$ 0", "recebida"],
        ["2025-12", "R$ 33.100", "R$ 11.030", "R$ 0", "erro"],
    ]
    add_table(doc, headers, rows, col_widths=[3, 3, 3, 3, 5])

    add_heading_styled(doc, "10.3 APURACAO_DETALHES", level=2)
    doc.add_paragraph(
        "18 itens de detalhamento (3 por periodo: 1 debito, 1 credito, 1 pagamento). "
        "Os itens de debito representam vendas (NF-e de saida), creditos representam "
        "compras (NF-e de entrada) e pagamentos representam guias de recolhimento."
    )

    add_heading_styled(doc, "10.4 Como o Modo Mock Funciona", level=2)
    doc.add_paragraph(
        "O seed.py e executado durante o lifespan da aplicacao quando MOCK_MODE=true. "
        "O processo funciona assim:"
    )
    items = [
        "1. Verifica se os dados ja existem (select limit 1 na tabela creditos)",
        "2. Se nao existem, insere todos os datasets nas tabelas correspondentes",
        "3. Se ja existem, pula o seed (idempotente)",
        "4. Log informativo via structlog em ambos os casos",
        "5. Os endpoints de leitura utilizam tanto dados em memoria (mock/data.py) "
        "quanto dados do banco (via modelos SQLAlchemy)",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_page_break(doc)


# ── Section 11: Consideracoes de Producao ────────────────────────────────────

def build_section_11(doc):
    add_heading_styled(doc, "11. Consideracoes de Producao", level=1)

    doc.add_paragraph(
        "Para implantar o microservico em ambiente de producao, os seguintes requisitos "
        "devem ser observados:"
    )
    doc.add_paragraph()

    add_heading_styled(doc, "11.1 Autenticacao mTLS (e-CNPJ)", level=2)
    doc.add_paragraph(
        "A comunicacao com a API do governo exige autenticacao mTLS utilizando o certificado "
        "digital e-CNPJ da empresa. O certificado e chave devem ser configurados via "
        "variaveis de ambiente GOV_CERT_PATH e GOV_KEY_PATH. O CA bundle pode ser "
        "especificado via GOV_CA_BUNDLE_PATH."
    )

    add_heading_styled(doc, "11.2 OAuth Bearer Token", level=2)
    doc.add_paragraph(
        "A API do governo utiliza OAuth 2.0 para autorizacao. O token e gerenciado pelo "
        "gov_token_manager.py que cuida da renovacao automatica. Credenciais fornecidas "
        "via GOV_CLIENT_ID e GOV_CLIENT_SECRET."
    )

    add_heading_styled(doc, "11.3 Limite de Consultas", level=2)
    doc.add_paragraph(
        "A Receita Federal impoe um limite de 2 (duas) consultas por dia por CNPJ. "
        "O sistema implementa controle deste limite via config.max_consultations_per_day. "
        "Em producao, e recomendavel implementar cache agressivo e processamento batch "
        "para maximizar o aproveitamento das consultas disponiveis."
    )

    add_heading_styled(doc, "11.4 Webhook para Respostas Assincronas", level=2)
    doc.add_paragraph(
        "A API do governo pode responder de forma assincrona via webhook. O endpoint "
        "POST /api/v1/webhook/gov recebe callbacks e armazena os eventos para "
        "processamento posterior. Em producao, o processamento deve incluir:"
    )
    items = [
        "Validacao do token/secret do webhook (WEBHOOK_TOKEN, WEBHOOK_SECRET)",
        "Upsert de creditos/debitos recebidos do governo",
        "Atualizacao do status de apuracao (recebida -> conciliada)",
        "Notificacao ao frontend via WebSocket ou polling",
        "Retry logic para falhas temporarias",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_heading_styled(doc, "11.5 Rate Limiting", level=2)
    doc.add_paragraph("Recomendacoes de rate limiting para producao:")
    items = [
        "Implementar middleware de rate limiting (ex: slowapi)",
        "Limitar a 2 consultas/dia/CNPJ para endpoints de governo",
        "Rate limit separado para endpoints internos (ex: 100 req/min)",
        "Monitorar e alertar quando proximo do limite diario",
        "Implementar fila de processamento para batch de consultas",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")

    add_heading_styled(doc, "11.6 Banco de Dados em Producao", level=2)
    doc.add_paragraph(
        "Substituir SQLite por PostgreSQL com driver asyncpg. A transicao e transparente "
        "gracas ao SQLAlchemy async - basta alterar a DATABASE_URL."
    )
    add_code_block(doc, """DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/apuracao""")

    add_heading_styled(doc, "11.7 Seguranca Adicional", level=2)
    items = [
        "Alterar JWT_SECRET_KEY para valor seguro em producao",
        "Implementar autenticacao JWT para todos os endpoints",
        "Configurar HTTPS/TLS no servidor uvicorn",
        "Implementar logs de auditoria para operacoes sensíveis",
        "Criptografar secrets em repositorio (vault/secrets manager)",
    ]
    for item in items:
        doc.add_paragraph(item, style="List Bullet")


# ── Main Function ────────────────────────────────────────────────────────────

def main():
    """Generate the API documentation Word document."""
    print(f"Gerando documentacao: {OUTPUT_FILE}")

    # Ensure output directory exists
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Create document
    doc = Document()

    # ── Configure Default Styles ──
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10.5)
    style.paragraph_format.space_after = Pt(6)

    # ── Configure Heading Styles ──
    for level, (size, color) in enumerate(
        [(18, PRIMARY_COLOR), (14, PRIMARY_COLOR), (12, RGBColor(0x2D, 0x6A, 0x4F))],
        start=1,
    ):
        h_style = doc.styles[f"Heading {level}"]
        h_style.font.name = "Calibri"
        h_style.font.size = Pt(size)
        h_style.font.color.rgb = color
        h_style.font.bold = True

    # ── Configure Header/Footer ──
    section = doc.sections[0]
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(2.5)
    section.right_margin = Cm(2.5)

    # Header
    header = section.header
    header_para = header.paragraphs[0]
    header_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = header_para.add_run("API Apuracao Assistida -- Documentacao Tecnica")
    run.font.size = Pt(8)
    run.font.color.rgb = RGBColor(0x99, 0x99, 0x99)
    run.font.name = "Calibri"

    # Footer with page number
    footer = section.footer
    footer_para = footer.paragraphs[0]
    footer_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = footer_para.add_run("Pagina ")
    run.font.size = Pt(8)
    run.font.color.rgb = RGBColor(0x99, 0x99, 0x99)

    # Add page number field
    fld_char_begin = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
    run._r.append(fld_char_begin)
    instr_text = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> PAGE </w:instrText>')
    run._r.append(instr_text)
    fld_char_end = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')
    run._r.append(fld_char_end)

    run2 = footer_para.add_run(" | AUDITTI -- Solucoes em Inteligencia Tributaria")
    run2.font.size = Pt(8)
    run2.font.color.rgb = RGBColor(0x99, 0x99, 0x99)

    # ── Build All Sections ──
    build_cover_page(doc)
    build_section_1(doc)   # Visao Geral
    build_section_2(doc)   # Stack Tecnica
    build_section_3(doc)   # Como Executar
    build_section_4(doc)   # Estrutura do Projeto
    build_section_5(doc)   # Configuracao
    build_section_6(doc)   # Modelos de Dados
    build_section_7(doc)   # Schemas Pydantic
    build_section_8(doc)   # Endpoints da API
    build_section_9(doc)   # Fluxo de Apuracao
    build_section_10(doc)  # Mock Data
    build_section_11(doc)  # Consideracoes de Producao

    # ── Save Document ──
    doc.save(OUTPUT_FILE)
    print(f"Documento gerado com sucesso: {OUTPUT_FILE}")
    print(f"Tamanho: {os.path.getsize(OUTPUT_FILE):,} bytes")


if __name__ == "__main__":
    main()
