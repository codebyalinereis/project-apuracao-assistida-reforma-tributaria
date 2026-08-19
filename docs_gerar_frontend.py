#!/usr/bin/env python3
"""
Gerador de Documentacao Tecnica do Frontend — Portal Apura
=========================================================
Gera um documento Word (.docx) completo com a documentacao tecnica
do frontend do Portal Apura (Reforma Tributaria IBS/CBS).

Uso:
    python docs_gerar_frontend.py

Requisitos:
    pip install python-docx
"""

import os
from docx import Document
from docx.shared import Pt, Inches, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml
from datetime import datetime

# ── Configuration ──────────────────────────────────────────────────────────

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs")
OUTPUT_FILE = os.path.join(OUTPUT_DIR, "Frontend-Apura-Portal.docx")

# Color palette matching the Apura green theme
COLOR_PRIMARY      = "2d6a4f"   # Green Moss
COLOR_PRIMARY_LIGHT = "dce8d8"  # Light green for table headers
COLOR_DARK          = "1b4332"  # Dark green
COLOR_ACCENT        = "c9a227"  # Gold
COLOR_WHITE         = "FFFFFF"
COLOR_LIGHT_GRAY    = "f5f7f5"  # App background
COLOR_SIDEBAR       = "1e3a5f"  # Sidebar blue
COLOR_INFO          = "5b8db8"  # Blue steel

# ── Helper Functions ───────────────────────────────────────────────────────

def set_cell_shading(cell, color: str):
    """Set background color on a table cell."""
    shading_elm = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color}"/>')
    cell._tc.get_or_add_tcPr().append(shading_elm)

def set_cell_text(cell, text: str, bold=False, font_size=10,
                  color=None, alignment=WD_ALIGN_PARAGRAPH.LEFT,
                  font_name="Calibri"):
    """Set text in a table cell with formatting."""
    cell.text = ""
    paragraph = cell.paragraphs[0]
    paragraph.alignment = alignment
    run = paragraph.add_run(text)
    run.font.size = Pt(font_size)
    run.font.name = font_name
    run.bold = bold
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    # Reduce cell spacing
    paragraph.paragraph_format.space_before = Pt(2)
    paragraph.paragraph_format.space_after = Pt(2)

def add_monospace_paragraph(doc, text, font_size=9, bold=False):
    """Add a paragraph in monospace font (Consolas)."""
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.name = "Consolas"
    run.font.size = Pt(font_size)
    run.bold = bold
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    return p

def create_table(doc, headers, rows, col_widths=None):
    """Create a formatted table with green theme headers."""
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Header row
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        set_cell_shading(cell, COLOR_PRIMARY)
        set_cell_text(cell, header, bold=True, font_size=9,
                      color=COLOR_WHITE,
                      alignment=WD_ALIGN_PARAGRAPH.CENTER)

    # Data rows
    for r_idx, row_data in enumerate(rows):
        for c_idx, cell_text in enumerate(row_data):
            cell = table.rows[r_idx + 1].cells[c_idx]
            # Alternating row colors
            bg = COLOR_LIGHT_GRAY if r_idx % 2 == 0 else COLOR_WHITE
            set_cell_shading(cell, bg)
            set_cell_text(cell, str(cell_text), font_size=9)

    # Set column widths if provided
    if col_widths:
        for row in table.rows:
            for i, width in enumerate(col_widths):
                if i < len(row.cells):
                    row.cells[i].width = Inches(width)

    return table

def add_page_break(doc):
    """Add a page break."""
    doc.add_page_break()

def add_section_heading(doc, text, level=1):
    """Add a heading with the green theme color."""
    heading = doc.add_heading(text, level=level)
    for run in heading.runs:
        if level == 1:
            run.font.color.rgb = RGBColor.from_string(COLOR_PRIMARY)
        elif level == 2:
            run.font.color.rgb = RGBColor.from_string(COLOR_DARK)
        else:
            run.font.color.rgb = RGBColor.from_string(COLOR_SIDEBAR)
    return heading

def add_bullet(doc, text, bold_prefix=None):
    """Add a bullet point, optionally with a bold prefix."""
    p = doc.add_paragraph(style="List Bullet")
    if bold_prefix:
        run_b = p.add_run(bold_prefix)
        run_b.bold = True
        run_b.font.size = Pt(10)
        run = p.add_run(text)
        run.font.size = Pt(10)
    else:
        run = p.add_run(text)
        run.font.size = Pt(10)
    return p

def add_code_block(doc, code, font_size=9):
    """Add a code block with monospace font and light gray background."""
    p = doc.add_paragraph()
    run = p.add_run(code)
    run.font.name = "Consolas"
    run.font.size = Pt(font_size)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    # Add shading
    shading_elm = parse_xml(f'<w:shd {nsdecls("w")} w:fill="f0f0f0"/>')
    p._p.get_or_add_pPr().append(shading_elm)
    return p

def setup_headers_footers(doc):
    """Configure header and footer for all sections."""
    for section in doc.sections:
        # Header
        header = section.header
        header_para = header.paragraphs[0]
        header_para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        run = header_para.add_run("Portal Apura — Documentacao Frontend")
        run.font.size = Pt(8)
        run.font.color.rgb = RGBColor.from_string("888888")
        run.italic = True

        # Footer with page number
        footer = section.footer
        footer_para = footer.paragraphs[0]
        footer_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = footer_para.add_run("Pagina ")
        run.font.size = Pt(8)
        run.font.color.rgb = RGBColor.from_string("888888")
        # Page number field
        fldChar1 = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
        run1 = footer_para.add_run()
        run1._r.append(fldChar1)
        instrText = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> PAGE </w:instrText>')
        run2 = footer_para.add_run()
        run2._r.append(instrText)
        fldChar2 = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')
        run3 = footer_para.add_run()
        run3._r.append(fldChar2)

# ── Main Document Generator ───────────────────────────────────────────────

def generate_document():
    """Generate the complete Frontend documentation Word document."""

    doc = Document()

    # Configure default font
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Calibri"
    font.size = Pt(10)

    # Configure heading styles
    for i in range(1, 4):
        hs = doc.styles[f"Heading {i}"]
        hs.font.name = "Calibri"

    setup_headers_footers(doc)

    # =====================================================================
    # COVER PAGE
    # =====================================================================
    doc.add_paragraph("")  # spacer
    doc.add_paragraph("")
    doc.add_paragraph("")

    # Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p_title.add_run("Portal Apura")
    run.font.size = Pt(36)
    run.font.color.rgb = RGBColor.from_string(COLOR_PRIMARY)
    run.bold = True

    # Subtitle
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p_sub.add_run("Documentacao Tecnica do Frontend")
    run.font.size = Pt(22)
    run.font.color.rgb = RGBColor.from_string(COLOR_DARK)
    run.bold = True

    doc.add_paragraph("")

    # Tagline
    p_tag = doc.add_paragraph()
    p_tag.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p_tag.add_run("Plataforma de Inteligencia Tributaria — Reforma Tributaria IBS/CBS")
    run.font.size = Pt(14)
    run.font.color.rgb = RGBColor.from_string(COLOR_ACCENT)
    run.italic = True

    doc.add_paragraph("")
    doc.add_paragraph("")

    # Metadata
    meta_items = [
        ("Versao", "1.0.0"),
        ("Data", "14/08/2026"),
        ("Stack", "Next.js 16 + React 19 + TypeScript + Tailwind CSS 4"),
        ("Ambiente", "Desenvolvimento (localhost:3000)"),
    ]
    meta_table = doc.add_table(rows=len(meta_items), cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (label, value) in enumerate(meta_items):
        cell_l = meta_table.rows[i].cells[0]
        cell_r = meta_table.rows[i].cells[1]
        set_cell_shading(cell_l, COLOR_PRIMARY_LIGHT)
        set_cell_text(cell_l, label, bold=True, font_size=11,
                      color=COLOR_PRIMARY, alignment=WD_ALIGN_PARAGRAPH.RIGHT)
        set_cell_text(cell_r, value, font_size=11)
        cell_r.width = Inches(4)
        cell_l.width = Inches(2)

    add_page_break(doc)

    # =====================================================================
    # 1. VISAO GERAL
    # =====================================================================
    add_section_heading(doc, "1. Visao Geral", level=1)

    doc.add_paragraph(
        "O Apura e uma aplicacao web completa construida com Next.js 16 que funciona como "
        "uma plataforma de inteligencia tributaria para a Reforma Tributaria Brasileira "
        "(IBS/CBS). O portal transforma dados fiscais em acoes que protegem margem, "
        "recuperam creditos e automatizam decisoes tributarias."
    )

    add_section_heading(doc, "Proposta de Valor", level=2)
    p_pv = doc.add_paragraph()
    run = p_pv.add_run(
        "Da conformidade fiscal para uma plataforma de protecao de margem, "
        "recuperacao de creditos e automatizacao tributaria."
    )
    run.italic = True

    p_flow = doc.add_paragraph()
    p_flow.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p_flow.add_run("COMPLIANCE  →  INTELIGENCIA  →  ACAO  →  RESULTADO FINANCEIRO")
    run.bold = True
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor.from_string(COLOR_PRIMARY)

    add_section_heading(doc, "Arquitetura", level=2)
    doc.add_paragraph(
        "A arquitetura segue o padrao Next.js App Router com API Proxy:"
    )
    add_code_block(doc, "Next.js App Router  →  API Proxy (/api/v1/*)  →  FastAPI Backend (porta 8001)")

    doc.add_paragraph(
        "Em desenvolvimento, o Next.js faz rewrite de /api/v1/* para "
        "http://localhost:8001/api/v1/*, eliminando problemas de CORS. "
        "Em producao, a variavel NEXT_PUBLIC_API_URL aponta para o backend real."
    )

    add_section_heading(doc, "Identidade Visual", level=2)
    doc.add_paragraph(
        "Identidade visual inspirada no selo 'Reforma Tributaria do Consumo', "
        "com versoes suaves e confortaveis. A paleta utiliza tons de verde musso "
        "como cor primaria, dourado suave como acento e azul petroleo na sidebar. "
        "O logo Apura utiliza o teal #00A79D na sidebar com tagline dourada."
    )

    add_page_break(doc)

    # =====================================================================
    # 2. STACK TECNICA
    # =====================================================================
    add_section_heading(doc, "2. Stack Tecnica", level=1)

    doc.add_paragraph("Tecnologias utilizadas no projeto e suas respectivas versoes:")

    tech_headers = ["Tecnologia", "Versao", "Uso"]
    tech_rows = [
        ["Next.js", "16.3.0", "Framework React com App Router e Turbopack"],
        ["React", "19.2.8", "Biblioteca UI"],
        ["React DOM", "19.2.8", "Renderizacao DOM para React"],
        ["TypeScript", "5.x", "Tipagem estatica (strict mode)"],
        ["Tailwind CSS", "4.x", "Estilizacao utility-first"],
        ["Recharts", "3.10.1", "Graficos (Area, Pie, Bar)"],
        ["Lucide React", "1.31.0", "Icones vetoriais"],
        ["clsx", "2.1.1", "Utilitario de classNames"],
        ["tailwind-merge", "3.6.0", "Merge inteligente de classes Tailwind"],
        ["class-variance-authority", "0.7.1", "Variantes de componentes"],
        ["ESLint", "9.x", "Linting de codigo"],
        ["eslint-config-next", "16.3.0", "Configuracao ESLint para Next.js"],
        ["PostCSS", "via @tailwindcss/postcss", "Processamento CSS (Tailwind v4)"],
    ]
    create_table(doc, tech_headers, tech_rows, col_widths=[2.0, 1.0, 4.0])

    add_page_break(doc)

    # =====================================================================
    # 3. COMO EXECUTAR
    # =====================================================================
    add_section_heading(doc, "3. Como Executar", level=1)

    add_section_heading(doc, "Pre-requisitos", level=2)
    add_bullet(doc, "Node.js 18.17 ou superior")
    add_bullet(doc, "npm 9+ (ou yarn/pnpm)")

    add_section_heading(doc, "Instalacao", level=2)
    add_code_block(doc, "# Entrar no diretorio do projeto\ncd project-apuracao-assistida-reforma-tributaria\n\n# Instalar dependencias\nnpm install")

    add_section_heading(doc, "Comandos Disponiveis", level=2)
    cmd_headers = ["Comando", "Descricao"]
    cmd_rows = [
        ["npm run dev", "Servidor de desenvolvimento (http://localhost:3000)"],
        ["npm run build", "Build de producao"],
        ["npm run start", "Servidor de producao (apos build)"],
        ["npm run lint", "Lint com ESLint"],
    ]
    create_table(doc, cmd_headers, cmd_rows, col_widths=[2.0, 5.0])

    add_section_heading(doc, "Primeiro Acesso", level=2)
    doc.add_paragraph("1. Execute npm install para instalar as dependencias")
    doc.add_paragraph("2. Execute npm run dev")
    doc.add_paragraph("3. Abra o navegador em http://localhost:3000")
    doc.add_paragraph("4. Navegue pelos modulos usando a sidebar esquerda")

    add_section_heading(doc, "Configuracao de Proxy (API)", level=2)
    doc.add_paragraph(
        "O arquivo next.config.ts configura o rewrite de /api/v1/* para o backend "
        "FastAPI rodando na porta 8001. Em producao, defina a variavel de ambiente "
        "NEXT_PUBLIC_API_URL com o endereco do backend real."
    )
    add_code_block(doc, '// next.config.ts\nconst nextConfig: NextConfig = {\n  turbopack: false,\n  async rewrites() {\n    return [{\n      source: "/api/v1/:path*",\n      destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}/api/v1/:path*`,\n    }];\n  },\n};')

    add_page_break(doc)

    # =====================================================================
    # 4. ESTRUTURA DO PROJETO
    # =====================================================================
    add_section_heading(doc, "4. Estrutura do Projeto", level=1)

    doc.add_paragraph("Arvore de diretorios com descricoes:")

    struct_headers = ["Diretorio / Arquivo", "Descricao"]
    struct_rows = [
        ["src/app/", "Rotas da aplicacao (App Router)"],
        ["src/app/layout.tsx", "Layout raiz (pt-BR, fonts, metadata)"],
        ["src/app/page.tsx", "Dashboard principal (Visao Geral)"],
        ["src/app/apuracao/page.tsx", "Modulo de Apuracao Assistida (star feature)"],
        ["src/app/creditos-ibs-cbs/page.tsx", "Central de Creditos IBS/CBS"],
        ["src/app/documentos-fiscais/page.tsx", "Auditoria de Documentos Fiscais"],
        ["src/app/fornecedores/page.tsx", "Score Fiscal do Fornecedor"],
        ["src/app/oportunidades/page.tsx", "Oportunidades de Recuperacao"],
        ["src/app/simulador/page.tsx", "Simulador da Reforma (desabilitado)"],
        ["src/app/compliance/page.tsx", "Compliance e Eventos Fiscais (desabilitado)"],
        ["src/app/precificacao/page.tsx", "Precificacao Tributaria (desabilitado)"],
        ["src/app/api-reforma/page.tsx", "API e Integracao"],
        ["src/app/globals.css", "Variaveis CSS e animacoes"],
        ["src/components/layout/", "Componentes de layout"],
        ["src/components/layout/Sidebar.tsx", "Navegacao lateral colapsavel"],
        ["src/components/layout/Header.tsx", "Barra superior (busca, usuario)"],
        ["src/components/layout/DashboardLayout.tsx", "Layout compositor (Sidebar+Header+Content)"],
        ["src/components/dashboard/", "Componentes do Dashboard"],
        ["src/components/dashboard/KPICard.tsx", "Card de metrica financeira"],
        ["src/components/dashboard/CreditTrendChart.tsx", "Grafico de evolucao (Area Chart)"],
        ["src/components/dashboard/CreditDistributionChart.tsx", "Grafico distribuicao NCM (Pie)"],
        ["src/components/dashboard/RecentAlerts.tsx", "Lista de alertas recentes"],
        ["src/components/dashboard/QuickActions.tsx", "Grid de acoes rapidas"],
        ["src/components/dashboard/StatusSummary.tsx", "Resumo de status (4 colunas)"],
        ["src/lib/utils.ts", "Funcoes utilitarias (formatacao, cores)"],
        ["src/lib/mock-data.ts", "Dados mock realistas (17 exports)"],
        ["src/lib/api.ts", "API client com fetch functions tipadas"],
        ["src/types/index.ts", "Definicoes TypeScript (21 tipos)"],
        ["next.config.ts", "Configuracao Next.js (proxy, turbopack)"],
        ["package.json", "Dependencias e scripts"],
        ["tsconfig.json", "Configuracao TypeScript"],
        ["postcss.config.mjs", "PostCSS (Tailwind v4)"],
        ["eslint.config.mjs", "ESLint"],
    ]
    create_table(doc, struct_headers, struct_rows, col_widths=[3.0, 4.0])

    add_page_break(doc)

    # =====================================================================
    # 5. NAVEGACAO (SIDEBAR)
    # =====================================================================
    add_section_heading(doc, "5. Navegacao (Sidebar)", level=1)

    doc.add_paragraph(
        "A sidebar e implementada em src/components/layout/Sidebar.tsx. "
        "Ela utiliza o hook usePathname() do Next.js para destacar a rota ativa "
        "e suporta modo colapsavel (w-16 quando recolhida, w-64 quando expandida). "
        "O gradiente de fundo vai de #1e3a5f (topo) a #162d4a (base). "
        "Alguns modulos estao temporariamente desabilitados (comentados no codigo)."
    )

    nav_headers = ["#", "Rota", "Label", "Icone", "Status"]
    nav_rows = [
        ["1", "/", "Visao Geral", "LayoutDashboard", "Ativo"],
        ["2", "/apuracao", "Apuracao Assistida", "ClipboardCheck", "Ativo"],
        ["3", "/creditos-ibs-cbs", "Creditos IBS/CBS", "CreditCard", "Ativo"],
        ["4", "/documentos-fiscais", "Documentos Fiscais", "FileText", "Ativo"],
        ["5", "/fornecedores", "Fornecedores", "Building2", "Ativo"],
        ["6", "/oportunidades", "Oportunidades", "Target", "Ativo"],
        ["7", "/api-reforma", "API Reforma", "Code2", "Ativo"],
        ["-", "/simulador", "Simulador", "Calculator", "Desabilitado"],
        ["-", "/compliance", "Compliance", "ShieldCheck", "Desabilitado"],
        ["-", "/precificacao", "Precificacao", "DollarSign", "Desabilitado"],
    ]
    create_table(doc, nav_headers, nav_rows, col_widths=[0.4, 1.8, 2.0, 1.8, 1.0])

    add_page_break(doc)

    # =====================================================================
    # 6. MODULO: APURACAO ASSISTIDA (DETAILED)
    # =====================================================================
    add_section_heading(doc, "6. Modulo: Apuracao Assistida", level=1)

    # 6.1 Visao Geral
    add_section_heading(doc, "6.1 Visao Geral do Modulo", level=2)
    doc.add_paragraph(
        "O modulo de Apuracao Assistida e o recurso principal (star feature) do Portal Apura. "
        "Ele implementa o fluxo completo do ciclo de vida da apuracao tributaria no novo "
        "sistema IBS/CBS da Reforma Tributaria."
    )
    doc.add_paragraph("Localizacao: src/app/apuracao/page.tsx")
    doc.add_paragraph("")

    p_flow = doc.add_paragraph()
    run = p_flow.add_run("Fluxo completo:")
    run.bold = True
    doc.add_paragraph(
        "Solicitar  →  Governo Calcula  →  Receber  →  Conciliar  "
        "→  Transmitir  →  Gerar Guia  →  Pagar"
    )

    doc.add_paragraph(
        "A pagina e um Client Component ('use client') que utiliza hooks do React "
        "(useState, useMemo, useCallback) para gerenciar estado local, filtros, modais, "
        "toasts e timeline de eventos. Os dados sao carregados do mock-data e as acoes "
        "chamam a API real via fetch."
    )

    # 6.2 Layout
    add_section_heading(doc, "6.2 Layout da Pagina", level=2)
    doc.add_paragraph("A pagina e dividida em 4 linhas principais:")

    layout_headers = ["Linha", "Conteudo", "Largura"]
    layout_rows = [
        ["Row 1", "Titulo + seletor de mes + botao 'Solicitar Apuracao'", "Full width"],
        ["Row 2", "4 KPI cards (Debitos IBS, Creditos IBS, Saldo a Pagar, Pagamentos)", "4 colunas (grid md:grid-cols-4)"],
        ["Row 3", "Tabela de Periodos (2/3) + Timeline de Eventos (1/3)", "3 colunas (lg:grid-cols-3)"],
        ["Row 4", "Tabela de Detalhamento com filtros e botoes de acao", "Full width"],
    ]
    create_table(doc, layout_headers, layout_rows, col_widths=[0.8, 4.5, 1.7])

    # 6.3 Tabela de Periodos
    add_section_heading(doc, "6.3 Tabela de Periodos", level=2)
    doc.add_paragraph(
        "A tabela de periodos exibe todos os periodos de apuracao disponiveis. "
        "Cada linha representa um mes fiscal e mostra os valores consolidados."
    )

    p_cols = doc.add_paragraph()
    run = p_cols.add_run("Colunas:")
    run.bold = True
    period_cols_headers = ["Coluna", "Alinhamento", "Descricao"]
    period_cols_rows = [
        ["Periodo", "left", "Formatado como MMM/AA (ex: Nov/25)"],
        ["Debitos IBS", "right", "Total de debitos do periodo (cor vermelha)"],
        ["Creditos IBS", "right", "Total de creditos do periodo (cor verde)"],
        ["Saldo IBS", "right", "Debitos - Creditos (negrito)"],
        ["Pagamentos", "right", "Total ja pago ou em-dash se zero"],
        ["Status", "center", "Badge colorido com label (recebida, conciliada, etc.)"],
        ["Acoes", "left", "Botoes contextuais por status + expandir/recolher"],
    ]
    create_table(doc, period_cols_headers, period_cols_rows, col_widths=[1.5, 1.0, 4.5])

    doc.add_paragraph("")
    doc.add_paragraph(
        "Linha expansivel: ao clicar no icone de chevron, uma sub-tabela aparece "
        "com o detalhamento item-a-item do periodo (Tipo, Documento, NCM, Contraparte, "
        "Valor Op., IBS, CBS). O periodo selecionado e destacado com bg-green-50/50."
    )

    # 6.4 Botoes de Acao
    add_section_heading(doc, "6.4 Botoes de Acao Contextuais", level=2)
    doc.add_paragraph(
        "Os botoes de acao variam conforme o status do periodo. A funcao "
        "getActionButtons() mapeia status para acoes disponiveis:"
    )

    action_headers = ["Status", "Acoes Disponiveis", "Cor", "Comportamento"]
    action_rows = [
        ["recebida", "Transmitir, Gerar Guia", "Verde (bg-green-700), Azul (bg-blue-600)", "Abre modal de transmissao ou geracao de guia"],
        ["conciliada", "Transmitir, Gerar Guia", "Verde, Azul", "Abre modal de transmissao ou geracao de guia"],
        ["em_processamento", "Aguardando...", "Cinza (bg-slate-200)", "Disabled, cursor-not-allowed"],
        ["transmitida", "Aguardando confirmacao, Gerar Guia", "Cinza (disabled), Azul", "Primeiro disabled, segundo abre modal"],
        ["paga", "Ver Guia", "Azul (bg-blue-600)", "Abre modal (em desenvolvimento)"],
        ["erro", "Retificar", "Laranja (bg-amber-600)", "Toast info: funcionalidade em desenvolvimento"],
    ]
    create_table(doc, action_headers, action_rows, col_widths=[1.2, 2.0, 2.0, 2.8])

    # 6.5 Modais
    add_section_heading(doc, "6.5 Modais Interativos", level=2)
    doc.add_paragraph(
        "Os modais utilizam overlay com bg-black/40 e backdrop-blur-sm. "
        "Sao gerenciados pelo estado modal: { type: 'solicitar'|'transmitir'|'guia'|null, data: {...} }. "
        "Cada modal tem Header (titulo + X), Body (formulario/dados) e Footer (Cancelar + Acao)."
    )

    # Modal Solicitar
    add_section_heading(doc, "Modal: Solicitar Apuracao", level=3)
    doc.add_paragraph(
        "Aberto pelo botao 'Solicitar Apuracao' na Row 1. Permite solicitar o "
        "calculo de debitos e creditos a Receita Federal."
    )
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)
    add_monospace_paragraph(doc, "|  Solicitar Apuracao                               [X]  |", 8)
    add_monospace_paragraph(doc, "|-----------------------------------------------------------|", 8)
    add_monospace_paragraph(doc, "|  CNPJ:  [11222333000181                             ]  |", 8)
    add_monospace_paragraph(doc, "|  Periodo:  [2025-11                                   ]  |", 8)
    add_monospace_paragraph(doc, "|  Descricao (opcional):  [                            ]  |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------+           |", 8)
    add_monospace_paragraph(doc, "|  | ! Isto solicitara o calculo de debitos e    |           |", 8)
    add_monospace_paragraph(doc, "|  |   creditos a Receita Federal. O resultado  |           |", 8)
    add_monospace_paragraph(doc, "|  |   sera entregue via webhook.               |           |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------+           |", 8)
    add_monospace_paragraph(doc, "|                              [Cancelar] [Solicitar Apuracao] |", 8)
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)

    p_campos = doc.add_paragraph()
    run = p_campos.add_run("Campos:")
    run.bold = True
    add_bullet(doc, "CNPJ (text input, default: 11222333000181)")
    add_bullet(doc, "Periodo de Apuracao (input type='month', default: mes atual)")
    add_bullet(doc, "Descricao (text input, opcional, placeholder: 'Apuracao mensal de Janeiro/2026')")
    add_bullet(doc, "Warning box: alerta amarelo informando que solicitara calculo a Receita Federal")

    p_btns = doc.add_paragraph()
    run = p_btns.add_run("Botoes:")
    run.bold = True
    add_bullet(doc, "Cancelar: fecha o modal")
    add_bullet(doc, "Solicitar Apuracao (verde): POST /api/v1/apuracao/solicitar com { cnpj, periodo, descricao }")

    # Modal Transmitir
    add_section_heading(doc, "Modal: Confirmar Transmissao", level=3)
    doc.add_paragraph(
        "Aberto pelo botao 'Transmitir' em periodos com status recebida ou conciliada. "
        "Exibe resumo dos valores antes de confirmar a transmissao."
    )
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)
    add_monospace_paragraph(doc, "|  Confirmar Transmissao                            [X]  |", 8)
    add_monospace_paragraph(doc, "|-----------------------------------------------------------|", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------------+  |", 8)
    add_monospace_paragraph(doc, "|  | Periodo:          Nov/25                         |  |", 8)
    add_monospace_paragraph(doc, "|  | Debitos IBS:      R$ 62.100,00   (vermelho)     |  |", 8)
    add_monospace_paragraph(doc, "|  | Creditos IBS:     R$ 28.500,00   (verde)        |  |", 8)
    add_monospace_paragraph(doc, "|  | ------------------------------------------------ |  |", 8)
    add_monospace_paragraph(doc, "|  | Saldo a Pagar (IBS):  R$ 33.600,00  (amarelo)    |  |", 8)
    add_monospace_paragraph(doc, "|  | Saldo a Pagar (CBS):  R$ 11.200,00  (amarelo)    |  |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------------+  |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------+           |", 8)
    add_monospace_paragraph(doc, "|  | Ao transmitir, confirma os valores calculados|           |", 8)
    add_monospace_paragraph(doc, "|  | e envia a apuracao para a Receita Federal.   |           |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------+           |", 8)
    add_monospace_paragraph(doc, "|                              [Cancelar] [Transmitir Apuracao] |", 8)
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)

    doc.add_paragraph("")
    p_info = doc.add_paragraph()
    run = p_info.add_run("Info box (indigo): ")
    run.bold = True
    doc.add_paragraph(
        "Ao transmitir, voce confirma os valores calculados e envia a apuracao para "
        "a Receita Federal. O resultado sera processado e confirmado via webhook."
    )

    # Modal Guia
    add_section_heading(doc, "Modal: Gerar Guia de Pagamento", level=3)
    doc.add_paragraph(
        "Aberto pelo botao 'Gerar Guia'. Antes da resposta, mostra saldo IBS/CBS e total. "
        "Apos a resposta da API, mostra os dados completos da guia gerada."
    )
    add_monospace_paragraph(doc, "=== ANTES da resposta (preview) ===", 8)
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)
    add_monospace_paragraph(doc, "|  Gerar Guia de Pagamento                          [X]  |", 8)
    add_monospace_paragraph(doc, "|-----------------------------------------------------------|", 8)
    add_monospace_paragraph(doc, "|  Periodo:          Nov/25                              |", 8)
    add_monospace_paragraph(doc, "|  Saldo IBS:        R$ 33.600,00                        |", 8)
    add_monospace_paragraph(doc, "|  Saldo CBS:        R$ 11.200,00                        |", 8)
    add_monospace_paragraph(doc, "|  -------------------------------------------------------|", 8)
    add_monospace_paragraph(doc, "|  Total a Pagar:    R$ 44.800,00                        |", 8)
    add_monospace_paragraph(doc, "|                              [Cancelar] [Gerar Guia]  |", 8)
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)

    doc.add_paragraph("")
    add_monospace_paragraph(doc, "=== APOS a resposta (guia gerada) ===", 8)
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)
    add_monospace_paragraph(doc, "|  Gerar Guia de Pagamento                          [X]  |", 8)
    add_monospace_paragraph(doc, "|-----------------------------------------------------------|", 8)
    add_monospace_paragraph(doc, "|  GUIA DE PAGAMENTO                         [Copiar]   |", 8)
    add_monospace_paragraph(doc, "|  Guia: 2025-11-IBS-CBS-001                            |", 8)
    add_monospace_paragraph(doc, "|  +-------------------+  +-------------------+            |", 8)
    add_monospace_paragraph(doc, "|  | Periodo: Nov/25   |  | Vencimento: ...    |            |", 8)
    add_monospace_paragraph(doc, "|  +-------------------+  +-------------------+            |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------------+  |", 8)
    add_monospace_paragraph(doc, "|  | Valor IBS:   R$ 33.600,00                          |  |", 8)
    add_monospace_paragraph(doc, "|  | Valor CBS:   R$ 11.200,00                          |  |", 8)
    add_monospace_paragraph(doc, "|  | ------------------------------------------------ |  |", 8)
    add_monospace_paragraph(doc, "|  | Valor Total: R$ 44.800,00                  (azul)  |  |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------------+  |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------------+  |", 8)
    add_monospace_paragraph(doc, "|  |  LINHA DIGITAVEL                                   |  |", 8)
    add_monospace_paragraph(doc, "|  |  85860000012 345678901234 012345678901 0 001234567890 |  |", 8)
    add_monospace_paragraph(doc, "|  +-------------------------------------------------+  |", 8)
    add_monospace_paragraph(doc, "+-----------------------------------------------------------+", 8)

    doc.add_paragraph("")
    p_guia = doc.add_paragraph()
    run = p_guia.add_run("Dados da guia:")
    run.bold = True
    add_bullet(doc, "Numero da guia (com botao copiar linha digitavel)")
    add_bullet(doc, "Periodo e vencimento em grid 2 colunas")
    add_bullet(doc, "Valor IBS, Valor CBS, Valor Total em card branco")
    add_bullet(doc, "Linha digitavel em bloco destacado (font-mono, tracking-wider)")
    add_bullet(doc, "Info box: guia sera gerada com codigo de barras para pagamento via DARF/PIX")

    # 6.6 Toast Notifications
    add_section_heading(doc, "6.6 Toast Notifications", level=2)
    doc.add_paragraph(
        "As notificacoes toast aparecem no canto superior direito (fixed top-4 right-4, z-50) "
        "e sao gerenciadas pelo estado toast: { id, message, type }. "
        "Utilizam setTimeout para auto-dismiss em 4 segundos e possuem botao de fechar."
    )

    toast_headers = ["Tipo", "Cor de Fundo", "Icone", "Mensagens Exemplo"]
    toast_rows = [
        ["success", "bg-green-50, border-green-200, text-green-800", "CheckCircle2", "Apuracao solicitada! Tiquete: xxx / Transmitida com sucesso! / Guia gerada!"],
        ["error", "bg-red-50, border-red-200, text-red-800", "AlertCircle", "Erro ao solicitar / Erro de conexao com o servidor"],
        ["info", "bg-blue-50, border-blue-200, text-blue-800", "AlertCircle", "Funcionalidade em desenvolvimento / Visualizacao de guias em desenvolvimento"],
    ]
    create_table(doc, toast_headers, toast_rows, col_widths=[0.8, 2.0, 1.2, 3.0])

    # 6.7 Timeline
    add_section_heading(doc, "6.7 Timeline de Eventos", level=2)
    doc.add_paragraph(
        "A timeline de eventos ocupa 1/3 da Row 3 e exibe uma lista vertical de eventos "
        "recebidos via webhook e acoes locais do usuario."
    )

    p_tl = doc.add_paragraph()
    run = p_tl.add_run("Caracteristicas:")
    run.bold = True
    add_bullet(doc, "Timeline vertical com dots coloridos por status")
    add_bullet(doc, "Cores: verde (sucesso), amarelo (pendente), vermelho (erro), azul (info)")
    add_bullet(doc, "Scrollable com max-h-[400px] e overflow-y-auto")
    add_bullet(doc, "Eventos iniciais carregados do mock-data (webhookEvents)")
    add_bullet(doc, "Acoes do usuario adicionam eventos no topo via addEvent():")
    add_bullet(doc, "  Solicitar apuracao → evento tipo 'solicitacao', status 'pendente'")
    add_bullet(doc, "  Transmitir → evento tipo 'transmissao', status 'pendente'")
    add_bullet(doc, "  Gerar guia → evento tipo 'guia', status 'sucesso'")
    add_bullet(doc, "IDs de eventos locais seguem o padrao LOC-{timestamp}")

    # 6.8 Tabela de Detalhamento
    add_section_heading(doc, "6.8 Tabela de Detalhamento", level=2)
    doc.add_paragraph(
        "A Row 4 contem a tabela de detalhamento por item, com filtros e acoes. "
        "Ela exibe todos os itens (debitos, creditos e pagamentos) do periodo selecionado."
    )

    p_filtros = doc.add_paragraph()
    run = p_filtros.add_run("Filtros:")
    run.bold = True
    add_bullet(doc, "Busca por texto: documento, CNPJ, NCM (case-insensitive)")
    add_bullet(doc, "Filtro por tipo: Todos, Debitos, Creditos, Pagamentos (select)")
    add_bullet(doc, "Botoes: Conciliar (verde), Gerar Guia (borda)")

    doc.add_paragraph("")
    p_subtotals = doc.add_paragraph()
    run = p_subtotals.add_run("Linha de subtotais:")
    run.bold = True
    doc.add_paragraph(
        "Acima da tabela, uma linha mostra: Debitos (vermelho), Creditos (verde), "
        "Pagamentos (azul), calculados dinamicamente com useMemo."
    )

    detail_cols_headers = ["Coluna", "Alinhamento", "Descricao"]
    detail_cols_rows = [
        ["Tipo", "left", "Badge: Debito (vermelho), Credito (verde), Pagamento (azul)"],
        ["Documento", "left", "Numero do documento fiscal"],
        ["Contraparte", "left", "Nome + CNPJ (2 linhas)"],
        ["NCM", "left", "Codigo NCM (mono) + descricao (truncado 120px)"],
        ["Valor Op.", "right", "Valor da operacao"],
        ["Aliq. IBS", "right", "Aliquota IBS (%) ou em-dash"],
        ["Valor IBS", "right", "Valor IBS (negrito)"],
        ["Aliq. CBS", "right", "Aliquota CBS (%) ou em-dash"],
        ["Valor CBS", "right", "Valor CBS (negrito)"],
        ["Data", "center", "Data de referencia formatada dd/mm/aaaa"],
        ["Acoes", "center", "Eye (detalhes), Download"],
    ]
    create_table(doc, detail_cols_headers, detail_cols_rows, col_widths=[1.2, 1.0, 4.8])

    doc.add_paragraph("")
    p_empty = doc.add_paragraph()
    run = p_empty.add_run("Empty state: ")
    run.bold = True
    doc.add_paragraph(
        'Quando nenhum item corresponde aos filtros, exibe: "Nenhum item encontrado" '
        'com subtitulo "Tente ajustar os filtros de busca".'
    )

    add_page_break(doc)

    # =====================================================================
    # 7. TIPOS TYPESCRIPT
    # =====================================================================
    add_section_heading(doc, "7. Tipos TypeScript", level=1)

    doc.add_paragraph(
        "Todos os tipos estao definidos em src/types/index.ts. O arquivo contem "
        "21 tipos organizados em duas categorias: tipos core (12) e tipos de Apuracao (9)."
    )

    add_section_heading(doc, "7.1 Tipos Core (12)", level=2)

    core_types_headers = ["Tipo", "Categoria", "Descricao / Campos Principais"]
    core_types_rows = [
        ["KPISummary", "Interface", "oportunidadesIdentificadas, creditosDisponiveis, aguardandoFornecedor, divergenciasRisco (all number)"],
        ["CreditoIBS", "Interface", "id, documento, serie, cnpjEmissor, nomeEmissor, ncm, descricaoNCM, cfop, valorOperacao, aliquotaIBS, valorCreditoIBS, aliquotaCBS, valorCreditoCBS, valorTotalCredito, status, motivoBloqueio?, dataEmissao, dataEntrada, acoes"],
        ["StatusCredito", "Union Type", "disponivel | bloqueado_fornecedor | em_risco | pendente_documentacao | apropriado | expirado"],
        ["AcaoCredito", "Union Type", "solicitar_regularizacao | notificar_fornecedor | gerar_guia | acompanhar | nenhuma"],
        ["Fornecedor", "Interface", "id, cnpj, razaoSocial, nomeFantasia, uf, municipio, scoreFiscal, totalCreditoPotencial, creditoBloqueado, creditoDisponivel, pendencias, ultimos12Meses, statusFornecedor, ultimaCompra"],
        ["DocumentoFiscal", "Interface", "id, chave, numero, serie, modelo, cnpjEmissor, nomeEmissor, cnpjDestinatario, nomeDestinatario, cfop, ncm, descricaoNCM, cst, valorTotal, baseICMS, aliquotaICMS, valorICMS, valorPIS, valorCOFINS, valorIBS, valorCBS, status, tipoOperacao, divergencias[], dataEmissao, dataEntrada, dataInclusao"],
        ["Divergencia", "Interface", "tipo, descricao, severidade (baixa|media|alta|critica), impactoFinanceiro, campo, valorEsperado, valorEncontrado"],
        ["Oportunidade", "Interface", "id, tipo, titulo, descricao, valorEstimado, status, cnpj, razaoSocial, dataIdentificacao, dataLimite?, prioridade, categoria, acoes[]"],
        ["SimulacaoCenario", "Interface", "id, nome, descricao, tributacaoAtual{icms,pis,cofins,ipi,total}, tributacaoReforma{ibs,cbs,iss,ipi,total}, impactoAnual, impactoPercentual, margemAtual, margemReforma"],
        ["EventoFiscal", "Interface", "id, tipo, descricao, status (rascunho|transmitido|aceito|rejeitado|cancelado), cnpj, dataCriacao, dataTransmissao?, protocolo?, valor, responsavel"],
        ["AlertaCompliance", "Interface", "id, tipo, titulo, descricao, severidade (info|aviso|atencao|critico), data, lido, modulo, acaoRecomendada"],
        ["SimulacaoPrecificacao", "Interface", "produto, ncm, custo, margemAtual, precoAtual, encargosTributosAtual, encargosTributosReforma, margemReforma, precoSugerido, impactoNoPreco"],
        ["APIMetric", "Interface", "endpoint, requisicoesHoje, requisicoesMes, latenciaMedia, status (operacional|degradado|indisponivel), ultimaChamada"],
        ["ChartDataPoint", "Interface", "name, valor, quantidade? (generico para graficos)"],
    ]
    create_table(doc, core_types_headers, core_types_rows, col_widths=[1.5, 1.0, 4.5])

    add_section_heading(doc, "7.2 Tipos de Apuracao (9)", level=2)

    apuracao_types_headers = ["Tipo", "Categoria", "Valores / Campos"]
    apuracao_types_rows = [
        ["StatusApuracao", "Union Type", "recebida | em_processamento | transmitida | conciliada | paga | erro (6 valores)"],
        ["TipoApuracaoItem", "Union Type", "debito | credito | pagamento"],
        ["ApuracaoPeriod", "Interface", "periodo, cnpj, totalDebitosIBS, totalCreditosIBS, totalDebitosCBS, totalCreditosCBS, saldoIBS, saldoCBS, totalPagamentos, statusApuracao, dataRecebimento?, dataConciliacao?"],
        ["ApuracaoItem", "Interface", "id, periodo, tipo, documento, cfop, ncm, descricaoNCM, cnpjContraparte, nomeContraparte, valorOperacao, aliquotaIBS, valorIBS, aliquotaCBS, valorCBS, dataReferencia"],
        ["ApuracaoResumo", "Interface", "periodos: ApuracaoPeriod[], detalhes: ApuracaoItem[], divergencias: Divergencia[]"],
        ["GuiaPagamento", "Interface", "guia, periodo, valorIBS, valorCBS, valorTotal, vencimento, linhaDigitavel"],
        ["ApuracaoSolicitacaoResponse", "Interface", "ok, tiquete?, periodo?, status?, error?"],
        ["ApuracaoAcaoResponse", "Interface", "ok, periodo?, guia?, valorIBS?, valorCBS?, valorTotal?, vencimento?, linhaDigitavel?, status?, error?, timestamp?"],
    ]
    create_table(doc, apuracao_types_headers, apuracao_types_rows, col_widths=[2.0, 1.0, 4.0])

    add_page_break(doc)

    # =====================================================================
    # 8. API CLIENT
    # =====================================================================
    add_section_heading(doc, "8. API Client (src/lib/api.ts)", level=1)

    doc.add_paragraph(
        "O arquivo src/lib/api.ts contem funcoes fetch tipadas para comunicacao com o backend. "
        "Todas as funcoes usam o helper fetchJSON<T>(path, init) que faz fetch para "
        "/api/v1{path} com Content-Type application/json. Em desenvolvimento, o Next.js "
        "faz rewrite para http://localhost:8001/api/v1/*."
    )

    api_headers = ["Modulo", "Funcao", "Metodo", "Path", "Parametros", "Retorno"]
    api_rows = [
        # Dashboard
        ["Dashboard", "fetchKPI", "GET", "/kpi", "cnpj?", "KPISummary"],
        ["Dashboard", "fetchHistoricoMensal", "GET", "/dashboard/historico-mensal", "-", "ChartDataPoint[]"],
        ["Dashboard", "fetchDistribuicaoNCM", "GET", "/dashboard/distribuicao-ncm", "-", "ChartDataPoint[]"],
        # Creditos
        ["Creditos", "fetchCreditos", "GET", "/creditos/consultar", "cnpj?, dataInicio?, dataFim?, status?", "{ creditos: CreditoIBS[], total, status }"],
        # Fornecedores
        ["Fornecedores", "fetchFornecedores", "GET", "/fornecedores", "uf?, score_min?, page?, page_size?", "{ items: Fornecedor[], total }"],
        ["Fornecedores", "fetchFornecedorScore", "GET", "/fornecedores/score", "cnpj", "{ fornecedor, score, nivel }"],
        # Documentos
        ["Documentos", "fetchDocumentos", "GET", "/documentos", "cnpj?, status?, tipo?", "{ items: DocumentoFiscal[], total }"],
        ["Documentos", "validarDocumento", "POST", "/documentos/validar", "chave (body)", "{ valido, documento, divergencias, impacto }"],
        # Oportunidades
        ["Oportunidades", "fetchOportunidades", "GET", "/oportunidades", "tipo?, prioridade?, status?", "Oportunidade[]"],
        # Simulacao
        ["Simulacao", "fetchSimulacaoReforma", "GET", "/simulacao/reforma", "cnpj?, cenario?", "{ cenarios, impactoTotal }"],
        ["Simulacao", "fetchSimulacaoPrecificacao", "GET", "/simulacao/precificacao", "cnpj?", "{ produtos, summary }"],
        # Eventos
        ["Eventos", "fetchEventos", "GET", "/eventos", "cnpj?, status?", "EventoFiscal[]"],
        # Compliance
        ["Compliance", "fetchAlertas", "GET", "/compliance/alertas", "severidade?, modulo?, lido?", "AlertaCompliance[]"],
        ["Compliance", "marcarAlertaComoLido", "PATCH", "/compliance/alertas/{id}/ler", "id (path)", "{ ok }"],
        # Precificacao
        ["Precificacao", "fetchPrecificacao", "GET", "/precificacao", "cnpj?", "{ produtos, summary }"],
        # Apuracao
        ["Apuracao", "fetchApuracao", "GET", "/apuracao", "cnpj?, periodo?", "ApuracaoResumo"],
        ["Apuracao", "fetchApuracaoDetalhes", "GET", "/apuracao/detalhes", "periodo, tipo?", "ApuracaoItem[]"],
        ["Apuracao", "solicitarApuracao", "POST", "/apuracao/solicitar", "{ cnpj, periodo, descricao? } (body)", "ApuracaoSolicitacaoResponse"],
        ["Apuracao", "transmitirApuracao", "POST", "/apuracao/{periodo}/transmitir", "periodo (path)", "ApuracaoAcaoResponse"],
        ["Apuracao", "gerarGuia", "POST", "/apuracao/{periodo}/gerar-guia", "periodo (path)", "ApuracaoAcaoResponse"],
    ]
    create_table(doc, api_headers, api_rows, col_widths=[1.0, 1.5, 0.6, 1.5, 1.4, 1.5])

    add_page_break(doc)

    # =====================================================================
    # 9. UTILITARIOS
    # =====================================================================
    add_section_heading(doc, "9. Utilitarios (src/lib/utils.ts)", level=1)

    utils_headers = ["Funcao", "Assinatura", "Descricao"]
    utils_rows = [
        ["cn", "cn(...inputs: ClassValue[]): string", "Combinacao de classes com clsx + tailwind-merge"],
        ["formatCurrency", "formatCurrency(value: number): string", "Formata para R$ (BRL) usando Intl.NumberFormat"],
        ["formatPercentage", "formatPercentage(value: number): string", "Formata para % (value/100, 1 casa decimal)"],
        ["formatNumber", "formatNumber(value: number): string", "Formata numero com separador de milhar (pt-BR)"],
        ["formatDate", "formatDate(dateStr: string): string", "Formata para dd/mm/aaaa"],
        ["formatDateShort", "formatDateShort(dateStr: string): string", "Formata para dd/mes (ex: 14/Ago)"],
        ["formatPeriod", "formatPeriod(periodo: string): string", "Converte '2025-11' para 'Nov/25'"],
        ["getScoreColor", "getScoreColor(score: number): string", "Retorna classe Tailwind: >=80 verde, >=60 amarelo, >=40 laranja, <40 vermelho"],
        ["getScoreLabel", "getScoreLabel(score: number): string", "Retorna: Excelente (>=80), Bom (>=60), Atencao (>=40), Critico (<40)"],
        ["getStatusColor", "getStatusColor(status: string): string", "Mapa de status para classes bg/text (35 entradas cobrindo todos os modulos)"],
        ["getStatusLabel", "getStatusLabel(status: string): string", "Mapa de status para labels em portugues (35 entradas)"],
    ]
    create_table(doc, utils_headers, utils_rows, col_widths=[1.3, 2.7, 3.0])

    add_page_break(doc)

    # =====================================================================
    # 10. DADOS MOCK
    # =====================================================================
    add_section_heading(doc, "10. Dados Mock (src/lib/mock-data.ts)", level=1)

    doc.add_paragraph(
        "O arquivo src/lib/mock-data.ts contem 17 exports com dados realistas para "
        "desenvolvimento e prototipacao. Os dados usam CNPJs, NCMs e valores que "
        "replicam cenarios reais do varejo e industria brasileira."
    )

    mock_headers = ["Export", "Tipo", "Quantidade", "Conteudo"]
    mock_rows = [
        ["kpiSummary", "Object", "1", "4 KPIs financeiros (oportunidades, creditos, aguardando, divergencias)"],
        ["creditosIBS", "CreditoIBS[]", "8", "Creditos com 4 status: disponivel, bloqueado_fornecedor, em_risco, pendente_documentacao"],
        ["fornecedores", "Fornecedor[]", "6", "Scores 20-95, 6 UFs (SP, RJ, PR, RS, BA), status variados"],
        ["documentosFiscais", "DocumentoFiscal[]", "8", "NF-e com 1-3 divergencias cada, tipos: reconhecida, nao_reconhecida, uso_consumo, devolucao"],
        ["oportunidades", "Oportunidade[]", "6", "R$ 8.500 a R$ 120.000, prioridades critica/alta/media/baixa"],
        ["simulacaoCenarios", "SimulacaoCenario[]", "3", "Eletronicos, alimenticios, servicos industriais (impacto + e -)"],
        ["eventosFiscais", "EventoFiscal[]", "5", "5 statuses: rascunho, transmitido, aceito, rejeitado, cancelado"],
        ["alertasCompliance", "AlertaCompliance[]", "8", "4 severidades, 7 modulos diferentes"],
        ["simulacaoPrecificacao", "SimulacaoPrecificacao[]", "6", "Produtos com margens atuais e pos-reforma"],
        ["apiMetrics", "APIMetric[]", "5", "Endpoints com latencia e status (1 degradado)"],
        ["historicoMensal", "ChartDataPoint[]", "12", "Evolucao Jan/25 a Dez/25 para grafico Area"],
        ["distribuicaoPorNCM", "ChartDataPoint[]", "6", "Categorias NCM para grafico Pie"],
        ["distribuicaoPorUF", "ChartDataPoint[]", "6", "Distribuicao geografica (SP, RJ, PR, BA, RS, MG)"],
        ["tendenciaCredito", "ChartDataPoint[]", "12", "Tendencia de credito Jan/25 a Dez/25"],
        ["apuracaoPeriodos", "ApuracaoPeriod[]", "6", "Jul/25 a Dez/25, todos os 6 status de apuracao"],
        ["apuracaoDetalhes", "ApuracaoItem[]", "16", "Itens de debito, credito e pagamento por periodo"],
        ["webhookEvents", "Array", "7", "Eventos do timeline: sucesso, pendente, erro"],
    ]
    create_table(doc, mock_headers, mock_rows, col_widths=[1.8, 1.2, 0.7, 3.8])

    add_page_break(doc)

    # =====================================================================
    # 11. DESIGN SYSTEM
    # =====================================================================
    add_section_heading(doc, "11. Design System", level=1)

    add_section_heading(doc, "11.1 Paleta de Cores", level=2)
    doc.add_paragraph(
        "Identidade visual inspirada no selo 'Reforma Tributaria do Consumo', "
        "com versoes suaves e confortaveis."
    )

    color_headers = ["Nome", "Hex", "Uso"]
    color_rows = [
        ["Primary (Verde Musgo)", "#2d6a4f / #52b788 / #1b4332", "Cor principal, acentos, headings"],
        ["Accent (Dourado Suave)", "#c9a227 / #a68520", "Tagline, badge gov, destaques"],
        ["Info (Azul Aco)", "#5b8db8 / #7ba8c7", "Informacoes secundarias"],
        ["Sidebar", "#1e3a5f -> #162d4a", "Gradiente sidebar azul petroleo"],
        ["Background", "#f5f7f5", "Fundo off-white com tom verde"],
        ["Card Border", "#dce3dc", "Bordas suaves de cards"],
        ["Success", "#3d8b5e / #52b788", "Confirmacoes, creditos disponiveis"],
        ["Warning", "#d4943a / #e8b86d", "Alertas, itens em risco"],
        ["Danger", "#c45c5c / #d47878", "Erros, divergencias criticas"],
        ["Logo Apura", "#00A79D", "Icone teal na sidebar"],
    ]
    create_table(doc, color_headers, color_rows, col_widths=[2.0, 2.5, 3.0])

    add_section_heading(doc, "11.2 Cores de Status Apuracao", level=2)

    status_color_headers = ["Status", "Badge Color (Tailwind)", "Label"]
    status_color_rows = [
        ["recebida", "bg-blue-100 text-blue-800", "Recebida"],
        ["em_processamento", "bg-yellow-100 text-yellow-800", "Em Processamento"],
        ["transmitida", "bg-indigo-100 text-indigo-800", "Transmitida"],
        ["conciliada", "bg-green-100 text-green-800", "Conciliada"],
        ["paga", "bg-emerald-100 text-emerald-800", "Paga"],
        ["erro", "(usa fallback bg-gray-100 text-gray-800)", "Erro"],
    ]
    create_table(doc, status_color_headers, status_color_rows, col_widths=[1.8, 3.0, 1.5])

    add_section_heading(doc, "11.3 Componentes Visuais", level=2)
    add_bullet(doc, "ScoreRing: ", bold_prefix="ScoreRing: ")
    doc.add_paragraph(
        "Componente SVG com animacao de preenchimento (0-100). Gradiente de cor por faixa: "
        "verde (>=80), amarelo (>=60), laranja (>=40), vermelho (<40). Usado na pagina de Fornecedores."
    )
    add_bullet(doc, "KPICard: Card com icone colorido, valor R$, variacao %")
    add_bullet(doc, "Cards com borda lateral: Prioridade/operacao identificada por cor da borda")
    add_bullet(doc, "Badges: Status/severidade com cores semanticas (rounded-full, text-xs)")
    add_bullet(doc, "Tabelas: Cabecalho slate-50, linhas hover slate-50, divisores divide-y")
    add_bullet(doc, "Gov Badge: Badge amarelo #c9a227 na sidebar com texto 'Apuracao Assistida'")
    add_bullet(doc, "Modal: Overlay bg-black/40, backdrop-blur-sm, rounded-2xl, shadow-xl")
    add_bullet(doc, "Toast: Fixed top-right, rounded-lg, shadow-lg, auto-dismiss 4s")

    add_section_heading(doc, "11.4 Animacoes (CSS)", level=2)

    anim_headers = ["Nome", "Descricao"]
    anim_rows = [
        ["fade-in", "Entrada suave: translateY(10px) + opacity 0->1, duration 500ms"],
        ["card-hover", "Elevacao sutil no hover: box-shadow verde + translateY(-2px)"],
        ["score-ring-animated", "Preenchimento do circulo de score com stroke-dashoffset"],
        ["gov-gradient", "Gradiente verde -> azul para backgrounds institucionais"],
        ["gov-glow", "Glow verde sutil para elementos ativos (box-shadow)"],
    ]
    create_table(doc, anim_headers, anim_rows, col_widths=[2.0, 5.0])

    add_page_break(doc)

    # =====================================================================
    # 12. MODULOS SECUNDARIOS
    # =====================================================================
    add_section_heading(doc, "12. Modulos Secundarios", level=1)

    doc.add_paragraph(
        "Breve descricao dos demais modulos do portal (alem da Apuracao Assistida):"
    )

    sec_headers = ["Modulo", "Rota", "Descricao"]
    sec_rows = [
        ["Visao Geral", "/", "Dashboard principal com 4 KPIs financeiros (Oportunidades R$, Creditos Disponiveis R$, Aguardando Fornecedor R$, Divergencias/Risco R$), grafico de evolucao de creditos (Area Chart, 12 meses), grafico de distribuicao por NCM (Pie Chart), alertas recentes com severidade, acoes rapidas (6 atalhos) e resumo de status (validados, divergencias, pendentes, em risco)."],
        ["Creditos IBS/CBS", "/creditos-ibs-cbs", "Central de gestao de creditos com cards resumo (Total, Disponiveis, Bloqueados, Em Risco), filtros por texto e status, tabela com colunas (NF, Emissor, NCM, Credito IBS, Credito CBS, Total, Status, Data, Acoes) e badges de status coloridos com icones."],
        ["Documentos Fiscais", "/documentos-fiscais", "Auditoria preventiva de NF-e com tabs por tipo de operacao (Reconhecidas, Nao Reconhecidas, Uso/Consumo), linhas expansiveis com detalhes da divergencia (severidade, descricao, campo, esperado vs encontrado, impacto R$), filtros por texto, status e tipo."],
        ["Fornecedores", "/fornecedores", "Score Fiscal com visual SVG animado (ScoreRing). Banner de alerta para score < 50. Cards com: score, CNPJ, UF, credito potencial/bloqueado/disponivel. Stats 12 meses: documentos, divergencias, atrasos, regularidade. Ordenacao por score (menor = maior risco)."],
        ["Oportunidades", "/oportunidades", "Identificacao de valor financeiro com cards com borda colorida por prioridade (critica=vermelho, alta=laranja, media=amarelo, baixa=azul). Valor estimado em destaque verde. Filtros por tipo, prioridade e status. Badge de estrela para oportunidades criticas e altas."],
        ["Simulador", "/simulador", "Comparativo cenario atual x IBS/CBS com 3 cenarios completos (eletronicos, alimenticios, servicos industriais). Detalhamento: ICMS/PIS/COFINS/IPI vs IBS/CBS/ISS/IPI. Impacto anual em R$ e percentual. Grafico de barras comparativo. (Desabilitado no menu)."],
        ["Compliance", "/compliance", "Alertas filtraveis por severidade (critico, atencao, aviso, info) com cards contendo icone, titulo, modulo e acao recomendada. Eventos fiscais com gestao de ciclo (rascunho -> transmitido -> aceito/rejeitado). (Desabilitado no menu)."],
        ["Precificacao", "/precificacao", "Impacto no preco e margem por produto com cards resumo, grafico comparativo de encargos tributarios, tabela completa (produto, NCM, custo, margens, precos, impacto %) e secao de recomendacao. (Desabilitado no menu)."],
        ["API Reforma", "/api-reforma", "Documentacao e monitoramento de API com status dos endpoints, chave de API com botao copiar, cards de documentacao com request/response JSON e planos de consumo."],
    ]
    create_table(doc, sec_headers, sec_rows, col_widths=[1.3, 1.2, 5.0])

    add_page_break(doc)

    # =====================================================================
    # 13. NOTAS TECNICAS
    # =====================================================================
    add_section_heading(doc, "13. Notas Tecnicas", level=1)

    notes_headers = ["Topico", "Detalhes"]
    notes_rows = [
        ["Turbopack desabilitado", "turbopack: false no next.config.ts. Turbopack possui issue conhecida no Windows que causa travamento. Usar Webpack em desenvolvimento."],
        ["Porta do Backend", "A porta padrao e 8001 (NEXT_PUBLIC_API_URL default). A porta 8000 causa travamento no Windows em algumas configuracoes."],
        ["Warning no next.config.ts", "Mensagem de warning ao iniciar o dev server e esperada e inofensiva (relacionada ao rewrite config). Pode ser ignorada."],
        ["Modulos desabilitados", "Simulador, Compliance e Precificacao estao comentados no Sidebar.tsx. Os arquivos de pagina existem mas nao estao acessiveis via navegacao. Descomentar quando for usar."],
        ["Dados Mock vs API Real", "O modulo Apuracao usa mock-data para renderizacao inicial, mas chama a API real via fetch nos handlers (handleSolicitar, handleTransmitir, handleGerarGuia). Os demais modulos usam apenas mock-data."],
        ["Formatacao pt-BR", "Toda a formatacao de numeros, moeda e datas segue o locale pt-BR via Intl.NumberFormat e Intl.DateTimeFormat."],
        ["Webhook Events", "Os eventos do timeline sao mutaveis (estado local). Acoes do usuario adicionam eventos dinamicamente via addEvent(). Eventos iniciais vem do mock-data."],
        ["Status Apuracao - erro", "O status 'erro' nao possui mapeamento de cor em getStatusColor(), usando fallback cinza (bg-gray-100 text-gray-800)."],
    ]
    create_table(doc, notes_headers, notes_rows, col_widths=[2.0, 5.5])

    doc.add_paragraph("")
    p_end = doc.add_paragraph()
    p_end.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p_end.add_run("--- Fim do Documento ---")
    run.italic = True
    run.font.color.rgb = RGBColor.from_string("888888")

    # =====================================================================
    # SAVE
    # =====================================================================
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    doc.save(OUTPUT_FILE)
    print(f"Documento gerado com sucesso: {OUTPUT_FILE}")
    print(f"Tamanho do arquivo: {os.path.getsize(OUTPUT_FILE):,} bytes")

    return OUTPUT_FILE


# ── Entry Point ────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("=" * 60)
    print("Gerador de Documentacao - Portal Apura Frontend")
    print("=" * 60)
    generate_document()
    print("=" * 60)
    print("Concluido!")
