#!/usr/bin/env python3
"""
Gera o documento de escopo do produto "Portal da Reforma Tributaria"
em formato .docx profissional para apresentacao a diretoria.
"""

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml
import os

# ── Constants ──────────────────────────────────────────────────────────────────

OUTPUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                           "ESCOCO_PRODUTO_REFORMA_TRIBUTARIA.docx")

# Colors
DARK_BLUE    = RGBColor(0x1E, 0x3A, 0x5F)
MEDIUM_BLUE  = RGBColor(0x25, 0x63, 0xEB)
LIGHT_BLUE   = RGBColor(0xDB, 0xEA, 0xFE)
WHITE        = RGBColor(0xFF, 0xFF, 0xFF)
BLACK        = RGBColor(0x00, 0x00, 0x00)
GREEN        = RGBColor(0x16, 0xA3, 0x4A)
YELLOW       = RGBColor(0xCA, 0x8A, 0x04)
RED          = RGBColor(0xDC, 0x26, 0x26)
GRAY         = RGBColor(0x6B, 0x72, 0x80)
LIGHT_GRAY   = RGBColor(0xF3, 0xF4, 0xF6)
ALT_ROW      = RGBColor(0xF0, 0xF7, 0xFF)
HIGHLIGHT_BG = "DBEAFE"   # light blue for highlight boxes
HEADER_HEX   = "1E3A5F"   # dark blue header
ALT_HEX      = "F0F7FF"    # alternating row
GREEN_HEX    = "DCFCE7"    # green highlight
YELLOW_HEX   = "FEF9C3"    # yellow highlight
RED_HEX      = "FEE2E2"    # red highlight
WHITE_HEX    = "FFFFFF"
GRAY_HEX     = "F3F4F6"
BORDER_HEX   = "D1D5DB"

FONT_NAME = "Calibri"
BODY_SIZE = Pt(11)
H1_SIZE   = Pt(22)
H2_SIZE   = Pt(16)
H3_SIZE   = Pt(13)


# ── Helper Functions ───────────────────────────────────────────────────────────

def set_cell_shading(cell, hex_color: str):
    """Apply background shading to a table cell."""
    shading_elm = parse_xml(
        f'<w:shd {nsdecls("w")} w:fill="{hex_color}" w:val="clear"/>'
    )
    cell._tc.get_or_add_tcPr().append(shading_elm)


def set_cell_text(cell, text, bold=False, color=None, size=None, align=None, font_name=None):
    """Set cell text with formatting."""
    cell.text = ""
    p = cell.paragraphs[0]
    if align:
        p.alignment = align
    run = p.add_run(text)
    run.font.name = font_name or FONT_NAME
    run.font.size = size or BODY_SIZE
    run.bold = bold
    if color:
        run.font.color.rgb = color
    # Set font name at run level for east-asia compatibility
    run._element.rPr.rFonts.set(qn("w:ascii"), font_name or FONT_NAME)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), font_name or FONT_NAME)
    return run


def style_header_row(table, hex_color=HEADER_HEX):
    """Style the first row of a table as header (dark bg, white text)."""
    for cell in table.rows[0].cells:
        set_cell_shading(cell, hex_color)
        for p in cell.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in p.runs:
                run.font.color.rgb = WHITE
                run.bold = True


def style_table(table, alt_hex=ALT_HEX):
    """Apply alternating row colors and borders."""
    for i, row in enumerate(table.rows):
        for cell in row.cells:
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            if i == 0:
                continue
            if i % 2 == 0:
                set_cell_shading(cell, alt_hex)
    # Set borders
    tbl = table._tbl
    tbl_pr = tbl.tblPr if tbl.tblPr is not None else parse_xml(f'<w:tblPr {nsdecls("w")}/>')
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'  <w:top w:val="single" w:sz="4" w:space="0" w:color="{BORDER_HEX}"/>'
        f'  <w:left w:val="single" w:sz="4" w:space="0" w:color="{BORDER_HEX}"/>'
        f'  <w:bottom w:val="single" w:sz="4" w:space="0" w:color="{BORDER_HEX}"/>'
        f'  <w:right w:val="single" w:sz="4" w:space="0" w:color="{BORDER_HEX}"/>'
        f'  <w:insideH w:val="single" w:sz="4" w:space="0" w:color="{BORDER_HEX}"/>'
        f'  <w:insideV w:val="single" w:sz="4" w:space="0" w:color="{BORDER_HEX}"/>'
        f'</w:tblBorders>'
    )
    tbl_pr.append(borders)


def add_heading1(doc, text):
    """Add a styled Heading 1."""
    h = doc.add_heading(text, level=1)
    for run in h.runs:
        run.font.color.rgb = DARK_BLUE
        run.font.name = FONT_NAME
        run.font.size = H1_SIZE
        run._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
        run._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    return h


def add_heading2(doc, text):
    """Add a styled Heading 2."""
    h = doc.add_heading(text, level=2)
    for run in h.runs:
        run.font.color.rgb = MEDIUM_BLUE
        run.font.name = FONT_NAME
        run.font.size = H2_SIZE
        run._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
        run._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    return h


def add_body(doc, text, bold=False, italic=False):
    """Add a body paragraph."""
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.name = FONT_NAME
    run.font.size = BODY_SIZE
    run.bold = bold
    run.italic = italic
    run._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    return p


def add_bullet(doc, text, bold_prefix="", level=0):
    """Add a bullet point."""
    p = doc.add_paragraph(style="List Bullet")
    if bold_prefix:
        r = p.add_run(bold_prefix)
        r.bold = True
        r.font.name = FONT_NAME
        r.font.size = BODY_SIZE
        r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
        r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    r = p.add_run(text)
    r.font.name = FONT_NAME
    r.font.size = BODY_SIZE
    r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    return p


def add_highlight_box(doc, text, bg_hex=HIGHLIGHT_BG):
    """Create a highlight/callout box using a single-cell table."""
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = table.cell(0, 0)
    set_cell_shading(cell, bg_hex)
    set_cell_text(cell, text, bold=False, color=DARK_BLUE, size=BODY_SIZE)
    cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.LEFT
    # borders for the box
    tbl = table._tbl
    tbl_pr = tbl.tblPr if tbl.tblPr is not None else parse_xml(f'<w:tblPr {nsdecls("w")}/>')
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'  <w:top w:val="single" w:sz="8" w:space="0" w:color="2563EB"/>'
        f'  <w:left w:val="single" w:sz="8" w:space="0" w:color="2563EB"/>'
        f'  <w:bottom w:val="single" w:sz="8" w:space="0" w:color="2563EB"/>'
        f'  <w:right w:val="single" w:sz="8" w:space="0" w:color="2563EB"/>'
        f'</w:tblBorders>'
    )
    tbl_pr.append(borders)
    # Set table width to full page
    tbl_w = parse_xml(f'<w:tblW {nsdecls("w")} w:w="5000" w:type="pct"/>')
    tbl_pr.append(tbl_w)
    # Add small margin after
    doc.add_paragraph()
    return table


def set_table_full_width(table):
    """Set table to use full page width."""
    tbl = table._tbl
    tbl_pr = tbl.tblPr if tbl.tblPr is not None else parse_xml(f'<w:tblPr {nsdecls("w")}/>')
    tbl_w = parse_xml(f'<w:tblW {nsdecls("w")} w:w="5000" w:type="pct"/>')
    tbl_pr.append(tbl_w)


def rgb_to_hex(color):
    """Convert an RGBColor or tuple to hex string."""
    if isinstance(color, RGBColor):
        return str(color).upper()
    elif isinstance(color, tuple):
        return f"{color[0]:02X}{color[1]:02X}{color[2]:02X}"
    return str(color)


def add_kpi_cell(cell, label, value, bg_hex, value_color):
    """Fill a KPI card cell."""
    if not isinstance(bg_hex, str):
        bg_hex = rgb_to_hex(bg_hex)
    if not isinstance(value_color, RGBColor):
        value_color = RGBColor(int(value_color[0:2], 16), int(value_color[2:4], 16), int(value_color[4:6], 16))
    set_cell_shading(cell, bg_hex)
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    # Label
    r = p.add_run(label + "\n")
    r.font.name = FONT_NAME
    r.font.size = Pt(9)
    r.bold = True
    r.font.color.rgb = DARK_BLUE
    r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    # Value
    r2 = p.add_run(value)
    r2.font.name = FONT_NAME
    r2.font.size = Pt(16)
    r2.bold = True
    r2.font.color.rgb = value_color
    r2._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r2._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)


def set_run_font(run, name=FONT_NAME, size=BODY_SIZE, bold=False, color=None, italic=False):
    """Set font properties on a run."""
    run.font.name = name
    run.font.size = size
    run.bold = bold
    run.font.color.rgb = color if color else run.font.color.rgb
    run.italic = italic
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)


# ── Main Document Generation ──────────────────────────────────────────────────

def generate():
    doc = Document()

    # ── Default style setup ─────────────────────────────────────────────────
    style = doc.styles["Normal"]
    style.font.name = FONT_NAME
    style.font.size = BODY_SIZE
    style.paragraph_format.space_after = Pt(6)

    # ── Margins ────────────────────────────────────────────────────────────
    for section in doc.sections:
        section.top_margin = Cm(2)
        section.bottom_margin = Cm(2)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)

    # ========================================================================
    # COVER PAGE
    # ========================================================================
    # Spacer
    for _ in range(4):
        doc.add_paragraph()

    # Title
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Portal da Reforma Tributária")
    r.font.name = FONT_NAME
    r.font.size = Pt(36)
    r.bold = True
    r.font.color.rgb = DARK_BLUE
    r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)

    # Subtitle
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Da conformidade fiscal para uma plataforma de proteção de margem,\n"
                   "recuperação de créditos e automação tributária.")
    r.font.name = FONT_NAME
    r.font.size = Pt(16)
    r.italic = True
    r.font.color.rgb = MEDIUM_BLUE
    r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)

    doc.add_paragraph()

    # Proposal line
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Proposta de Produto e Oportunidades de Geração de Receita")
    r.font.name = FONT_NAME
    r.font.size = Pt(14)
    r.bold = True
    r.font.color.rgb = DARK_BLUE
    r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)

    # Spacer to bottom
    for _ in range(8):
        doc.add_paragraph()

    # Footer line
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Confidencial — Uso Interno  |  Agosto 2026  |  Versão 1.0")
    r.font.name = FONT_NAME
    r.font.size = Pt(10)
    r.font.color.rgb = GRAY
    r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)

    # ========================================================================
    # TABLE OF CONTENTS
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "Sumário")

    toc_items = [
        "Resumo Executivo",
        "O Problema",
        "A Solução — Conceito do Produto",
        "Proposta de Valor e Posicionamento",
        "Módulos do Produto",
        "Tela Principal — Visão Financeira",
        "Central de Créditos IBS/CBS",
        "Score Fiscal do Fornecedor",
        "Simulador Financeiro da Reforma",
        "Auditoria Preventiva",
        "Estrutura do Portal",
        "Modelo de Receita",
        "Escopo Técnico",
        "Escopo do MVP",
        "Roadmap",
        "Próximos Passos",
    ]
    for i, item in enumerate(toc_items, 1):
        p = doc.add_paragraph()
        r = p.add_run(f"{i}.  {item}")
        r.font.name = FONT_NAME
        r.font.size = Pt(12)
        r.font.color.rgb = DARK_BLUE
        r._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
        r._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)

    # ========================================================================
    # 1. RESUMO EXECUTIVO
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "1. Resumo Executivo")

    add_body(doc,
        "A Reforma Tributária (Emenda Constitucional 132/2023) representa a maior transformação "
        "do sistema tributário brasileiro em décadas. Com a unificação de tributos e a criação "
        "do Imposto sobre Bens e Serviços (IBS) e da Contribuição sobre Bens e Serviços (CBS), "
        "as empresas terão um novo paradigma de apuração, crédito e pagamento. "
        "Esse cenário gera tanto riscos significativos — perda de créditos, classificação "
        "incorreta de NCMs, fornecedores inadimplentes — quanto oportunidades concretas de "
        "recuperação financeira e proteção de margem.")
    doc.add_paragraph()

    add_highlight_box(doc,
        "Proposta central: Plataforma para proteger margem e maximizar créditos tributários "
        "no IBS/CBS — demonstrando retorno financeiro direto ao cliente.")

    add_heading2(doc, "Indicadores de Impacto Financeiro")
    doc.add_paragraph()

    # KPI Table (1 row, 4 columns)
    kpi_table = doc.add_table(rows=1, cols=4)
    kpi_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_full_width(kpi_table)

    kpis = [
        ("Oportunidades Identificadas", "R$ 184.320", "2563EB", DARK_BLUE),
        ("Créditos Disponíveis", "R$ 72.430", "DCFCE7", GREEN),
        ("Aguardando Fornecedor", "R$ 41.200", "FEF9C3", YELLOW),
        ("Divergências / Risco", "R$ 70.690", "FEE2E2", RED),
    ]
    for idx, (label, value, bg_hex, value_color) in enumerate(kpis):
        add_kpi_cell(kpi_table.cell(0, idx), label, value, bg_hex, value_color)

    # ========================================================================
    # 2. O PROBLEMA
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "2. O Problema")

    add_body(doc,
        "O cenário atual de conformidade tributária no Brasil é caracterizado por processos "
        "manuais, fragmentados e reativos. As empresas operam em um ambiente de alta complexidade "
        "com risco fiscal permanente, especialmente diante das mudanças trazidas pela Reforma.")

    doc.add_paragraph()
    add_heading2(doc, "Principais Limitações do Cenário Atual")
    doc.add_paragraph()

    problems = [
        ("Foco em Conformidade Reativa",
         "Auditorias realizadas após a ocorrência do fato gerador, sem possibilidade de correção preventiva.",
         "Perda de créditos por erros já consolidados"),
        ("Auditoria Posterior e Manual",
         "Análise de XMLs e documentos fiscais de forma manual, sem cobertura sistemática de todas as operações.",
         "Ineficiência operacional e erro humano"),
        ("Visão Fragmentada dos Tributos",
         "Cada tributo analisado em isolamento, sem visão consolidada do impacto financeiro total.",
         "Decisões tributárias desalinhadas com a estratégia"),
        ("Sem Alerta Preventivo",
         "Ausência de monitoramento em tempo real de riscos fiscais e oportunidades de crédito.",
         "Exposição a autuações e multas"),
        ("Formato Ultrapassado de Entrega",
         "Relatórios em PDF e planilhas sem interatividade, dificultando a ação pelo cliente.",
         "Baixa aderência e valor percebido"),
    ]

    prob_table = doc.add_table(rows=len(problems) + 1, cols=3)
    set_table_full_width(prob_table)
    headers = ["Limitação", "Impacto no Cliente", "Perda Associada"]
    for i, h in enumerate(headers):
        set_cell_text(prob_table.cell(0, i), h, bold=True, color=WHITE, size=BODY_SIZE,
                      align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(prob_table)
    for r_idx, (lim, imp, perda) in enumerate(problems, 1):
        set_cell_text(prob_table.cell(r_idx, 0), lim, bold=True)
        set_cell_text(prob_table.cell(r_idx, 1), imp)
        set_cell_text(prob_table.cell(r_idx, 2), perda, color=RED)
    style_table(prob_table)

    doc.add_paragraph()
    add_highlight_box(doc,
        "Consequência: As empresas perdem milhões em créditos não aproveitados, "
        "pagam tributos a mais por classificação incorreta e ficam expostas a autuações "
        "que poderiam ter sido evitadas com monitoramento preventivo.")

    # ========================================================================
    # 3. A SOLUÇÃO
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "3. A Solução — Conceito do Produto")

    add_body(doc,
        "O Portal da Reforma Tributária transforma a abordagem de conformidade fiscal "
        "em uma plataforma ativa de proteção de margem, recuperação de créditos e "
        "automação tributária. A solução é estruturada em três pilares fundamentais:")

    doc.add_paragraph()

    pillars = [
        ("PROTEGER", "DC2626", RED,
         "Identificar riscos fiscais antes que se tornem prejuízos. Monitoramento preventivo de "
         "classificação fiscal, fornecedores em risco e divergências em documentos.",
         "Evita autuações, multas e perda de créditos por erros de classificação ou fornecedores inadimplentes."),
        ("RECUPERAR", "16A34A", GREEN,
         "Localizar créditos tributários disponíveis e não aproveitados, especialmente no novo "
         "cenário do IBS/CBS. Centralizar oportunidades de recuperação financeira.",
         "Gera retorno financeiro direto — o cliente vê dinheiro recuperado na plataforma."),
        ("AUTOMATIZAR", "2563EB", MEDIUM_BLUE,
         "Eliminar processos manuais de auditoria, análise fiscal e conformidade. Motor de regras "
         "que processa automaticamente XMLs, cruzamentos e validações.",
         "Reduz custos operacionais, aumenta cobertura de análise e libera a equipe para atividades estratégicas."),
    ]

    sol_table = doc.add_table(rows=len(pillars) + 1, cols=4)
    set_table_full_width(sol_table)
    sol_headers = ["Pilar", "Descrição", "Valor para o Cliente"]
    # Merge first two header cells for "Pilar"
    set_cell_text(sol_table.cell(0, 0), "Pilar", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(sol_table.cell(0, 1), "", bold=True, color=WHITE)
    set_cell_text(sol_table.cell(0, 2), "Descrição", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(sol_table.cell(0, 3), "Valor para o Cliente", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(sol_table)
    # Merge col 0 and 1 header
    sol_table.cell(0, 0).merge(sol_table.cell(0, 1))
    set_cell_text(sol_table.cell(0, 0), "Pilar", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)

    for r_idx, (name, color_hex, color_rgb, desc, value) in enumerate(pillars, 1):
        cell_name = sol_table.cell(r_idx, 0)
        cell_name.merge(sol_table.cell(r_idx, 1))
        set_cell_shading(cell_name, color_hex)
        set_cell_text(cell_name, f"  {name}", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(sol_table.cell(r_idx, 2), desc)
        set_cell_text(sol_table.cell(r_idx, 3), value)
    style_table(sol_table)

    # ========================================================================
    # 4. PROPOSTA DE VALOR
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "4. Proposta de Valor e Posicionamento")

    add_heading2(doc, "Jornada de Valor")
    doc.add_paragraph()

    # Flow table
    flow_items = ["COMPLIANCE", "INTELIGÊNCIA", "AÇÃO", "RESULTADO FINANCEIRO"]
    flow_table = doc.add_table(rows=1, cols=4)
    set_table_full_width(flow_table)
    colors_flow = ["1E3A5F", "2563EB", "16A34A", "CA8A04"]
    for i, (label, clr) in enumerate(zip(flow_items, colors_flow)):
        cell = flow_table.cell(0, i)
        set_cell_shading(cell, clr)
        set_cell_text(cell, label, bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)

    doc.add_paragraph()
    add_heading2(doc, "Por que Gera Receita?")
    doc.add_paragraph()

    revenue_points = [
        ("Retorno financeiro mensurável: ", "Cada crédito identificado e recuperado é dinheiro real para o cliente — o valor da plataforma se paga."),
        ("Prevenção de perdas: ", "Evitar uma autuação ou perda de crédito já justifica o investimento na ferramenta."),
        ("Eficiência operacional: ", "Automatizar auditorias e cruzamentos reduz horas de trabalho manual e custos operacionais."),
        ("Escalabilidade: ", "Modelo SaaS permite atender desde pequenas empresas até grandes corporações com custo marginal baixo."),
    ]
    for prefix, text in revenue_points:
        add_bullet(doc, text, bold_prefix=prefix)

    doc.add_paragraph()
    add_highlight_box(doc,
        "Diferenciação: Enquanto concorrentes focam em conformidade reativa (relatórios e auditorias "
        "pós-fato), nosso portal coloca o valor financeiro como produto principal — o cliente vê "
        "quanto está perdendo, quanto pode recuperar e quanto está protegendo. Isso transforma a "
        "conformidade fiscal de centro de custo em centro de receita.")

    # ========================================================================
    # 5. MÓDULOS DO PRODUTO
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "5. Módulos do Produto")

    add_body(doc,
        "O portal é composto por módulos independentes que podem ser comercializados "
        "separadamente ou em pacotes, permitindo flexibilidade comercial e upselling progressivo.")

    doc.add_paragraph()

    modules = [
        ("1", "Radar de Créditos IBS/CBS", "Identifica créditos disponíveis e não aproveitados no novo cenário tributário", "Mensalidade", "Ativo"),
        ("2", "Auditoria de Documentos Fiscais", "Analisa XML/NF-e automaticamente, detectando erros de emissão e classificação", "Por volume", "Ativo"),
        ("3", "Gestão de Créditos Condicionados", "Acompanha créditos bloqueados/condicionados com ações de liberação", "Plano premium", "Ativo"),
        ("4", "Fornecedor em Risco", "Score fiscal de fornecedores com alertas de risco em tempo real", "Add-on mensal", "Ativo"),
        ("5", "Operações Não Reconhecidas", "Identifica operações que não geram crédito tributário por classificação fiscal", "Por evento", "Ativo"),
        ("6", "Oportunidades de Recuperação", "Centraliza oportunidades de recuperação de créditos com rotas de ação", "Success fee", "Ativo"),
        ("7", "Monitor de Divergências", "Cruza dados de NF-e, SPED e manifestos para detectar inconsistências", "Por CNPJ", "Ativo"),
        ("8", "API Reforma Tributária", "Consultas e validações tributárias via API para integração com ERPs", "Por requisição", "Ativo"),
        ("9", "Simulador da Reforma", "Compara cenários antes/depois da reforma com impacto financeiro detalhado", "Relatório pago", "Planejado"),
        ("10", "Precificação Tributária", "Calcula impacto tributário no preço de venda por NCM e operação", "Módulo premium", "Planejado"),
        ("11", "Compliance e Eventos", "Centraliza eventos fiscais e prazos com fluxo de conformidade automatizado", "Por evento", "Planejado"),
        ("12", "Uso e Consumo Pessoal", "Identifica operações sem direito a crédito (uso/consumo pessoal)", "Plano compliance", "Planejado"),
        ("13", "Painel do Contador", "Gerencia múltiplos clientes com visão consolidada e white-label", "Licença B2B", "Roadmap"),
    ]

    mod_table = doc.add_table(rows=len(modules) + 1, cols=5)
    set_table_full_width(mod_table)
    mod_headers = ["#", "Módulo", "Valor Entregue", "Monetização", "Status"]
    for i, h in enumerate(mod_headers):
        set_cell_text(mod_table.cell(0, i), h, bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(mod_table)

    for r_idx, (num, nome, valor, monet, status) in enumerate(modules, 1):
        set_cell_text(mod_table.cell(r_idx, 0), num, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(mod_table.cell(r_idx, 1), nome, bold=True)
        set_cell_text(mod_table.cell(r_idx, 2), valor)
        set_cell_text(mod_table.cell(r_idx, 3), monet, align=WD_ALIGN_PARAGRAPH.CENTER)
        status_color = GREEN if status == "Ativo" else (YELLOW if status == "Planejado" else GRAY)
        set_cell_text(mod_table.cell(r_idx, 4), status, bold=True, color=status_color,
                      align=WD_ALIGN_PARAGRAPH.CENTER)
    style_table(mod_table)

    # ========================================================================
    # 6. TELA PRINCIPAL
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "6. Tela Principal — Visão Financeira")

    add_body(doc,
        "A tela principal do portal traduz a complexidade tributária em indicadores financeiros "
        "claros e acionáveis. O cliente não precisa entender de tributos — precisa entender "
        "quanto está em risco, quanto pode recuperar e o que precisa fazer agora.")

    doc.add_paragraph()
    add_heading2(doc, "KPIs Financeiros em Destaque")
    doc.add_paragraph()

    # Repeat KPIs
    kpi_table2 = doc.add_table(rows=1, cols=4)
    kpi_table2.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_full_width(kpi_table2)
    for idx, (label, value, bg_hex, value_color) in enumerate(kpis):
        add_kpi_cell(kpi_table2.cell(0, idx), label, value, bg_hex, value_color)

    doc.add_paragraph()
    add_heading2(doc, "Componentes da Tela Principal")
    doc.add_paragraph()

    screen_components = [
        ("KPI Cards", "4 indicadores financeiros em destaque: oportunidades, créditos disponíveis, aguardando fornecedor e divergências."),
        ("Gráfico de Evolução", "Linha temporal mostrando a evolução dos créditos e riscos mês a mês."),
        ("Distribuição por NCM", "Gráfico de barras com os NCMs que concentram maiores oportunidades e riscos."),
        ("Painel de Alertas", "Lista de alertas prioritários: fornecedores em risco, créditos expirando, divergências detectadas."),
        ("Ações Rápidas", "Botões de ação: exportar relatório, solicitar análise, configurar alertas, contatar suporte."),
        ("Resumo de Status", "Distribuição visual dos créditos por status: disponível, bloqueado, em risco, pendente."),
    ]

    comp_table = doc.add_table(rows=len(screen_components) + 1, cols=2)
    set_table_full_width(comp_table)
    set_cell_text(comp_table.cell(0, 0), "Componente", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(comp_table.cell(0, 1), "Descrição", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(comp_table)
    for r_idx, (comp, desc) in enumerate(screen_components, 1):
        set_cell_text(comp_table.cell(r_idx, 0), comp, bold=True)
        set_cell_text(comp_table.cell(r_idx, 1), desc)
    style_table(comp_table)

    # ========================================================================
    # 7. CENTRAL DE CRÉDITOS IBS/CBS
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "7. Central de Créditos IBS/CBS")

    add_body(doc,
        "A Central de Créditos é o módulo central do portal, responsável por consolidar "
        "toda a visão de créditos tributários do cliente no novo cenário do IBS/CBS. "
        "Ela transforma dados fiscais complexos em informações acionáveis.")

    doc.add_paragraph()
    add_heading2(doc, "Status de Créditos")
    doc.add_paragraph()

    statuses = [
        ("Disponível", "Crédito pronto para ser aproveitado e deduzido", "Aproveitar no próximo período de apuração",
         GREEN_HEX),
        ("Bloqueado", "Crédito condicionado por pendência do fornecedor ou regra fiscal", "Acionar fornecedor ou verificar regra",
         RED_HEX),
        ("Em Risco", "Crédito com prazo de validade próxima ou fornecedor com score baixo", "Priorizar aproveitamento",
         YELLOW_HEX),
        ("Pendente", "Crédito aguardando classificação ou documentação complementar", "Completar documentação",
         GRAY_HEX),
    ]

    stat_table = doc.add_table(rows=len(statuses) + 1, cols=3)
    set_table_full_width(stat_table)
    set_cell_text(stat_table.cell(0, 0), "Status", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(stat_table.cell(0, 1), "Significado", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(stat_table.cell(0, 2), "Ação Recomendada", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(stat_table)
    for r_idx, (status, meaning, action, bg) in enumerate(statuses, 1):
        set_cell_text(stat_table.cell(r_idx, 0), status, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_shading(stat_table.cell(r_idx, 0), bg)
        set_cell_text(stat_table.cell(r_idx, 1), meaning)
        set_cell_text(stat_table.cell(r_idx, 2), action)
    style_table(stat_table)

    doc.add_paragraph()
    add_heading2(doc, "Funcionalidades da Central")
    features_central = [
        "Filtro por período, NCM, fornecedor e status de crédito",
        "Exportação de relatório de créditos para ERP e contabilidade",
        "Alertas automáticos de créditos expirando nos próximos 30 dias",
        "Histórico de aproveitamento e dedução por período de apuração",
        "Comparativo de créditos antes vs. depois da Reforma Tributária",
        "Integração com módulo de Fornecedor em Risco para bloqueios automáticos",
    ]
    for feat in features_central:
        add_bullet(doc, feat)

    # ========================================================================
    # 8. SCORE FISCAL DO FORNECEDOR
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "8. Score Fiscal do Fornecedor")

    add_body(doc,
        "O Score Fiscal avalia a saúde fiscal de cada fornecedor em uma escala de 0 a 100, "
        "permitindo que o cliente tome decisões de compra baseadas em risco tributário. "
        "Fornecedores com score baixo podem bloquear créditos ou gerar autuações.")

    doc.add_paragraph()

    add_highlight_box(doc,
        "Exemplo: Fornecedor ABC Ltda — Score 42/100 (Risco Alto)\n"
        "Risco: Créditos de R$ 15.340 bloqueados por pendências fiscais do fornecedor. "
        "Ação recomendada: Solicitar regularização antes de aprovar novas compras.")

    doc.add_paragraph()
    add_heading2(doc, "Camadas de Avaliação")
    doc.add_paragraph()

    layers = [
        ("Cadastral", "15%", "Situação CNPJ, inscrição estadual, CNAE, tempo de atividade"),
        ("Fiscal", "30%", "Regularidade de emissão de NF-e, Sintegra, SPED, DIRF, DCTF"),
        ("Operacional", "20%", "Prazo médio de entrega, índice de cancelamento, devoluções"),
        ("Financeiro", "25%", "Inadimplência, protestos, restrições financeiras, CND"),
        ("Compliance", "10%", "Certificações, auditorias anteriores, aderência a normas setoriais"),
    ]

    layer_table = doc.add_table(rows=len(layers) + 1, cols=3)
    set_table_full_width(layer_table)
    set_cell_text(layer_table.cell(0, 0), "Camada", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(layer_table.cell(0, 1), "Peso", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(layer_table.cell(0, 2), "Dados Avaliados", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(layer_table)
    for r_idx, (camada, peso, dados) in enumerate(layers, 1):
        set_cell_text(layer_table.cell(r_idx, 0), camada, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(layer_table.cell(r_idx, 1), peso, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(layer_table.cell(r_idx, 2), dados)
    style_table(layer_table)

    doc.add_paragraph()
    add_heading2(doc, "Funcionalidades do Score")
    features_score = [
        "Score calculado automaticamente com atualização diária",
        "Histórico de evolução do score ao longo do tempo",
        "Comparativo entre fornecedores do mesmo setor",
        "Alertas de deterioração de score em tempo real",
        "Recomendações de ação baseadas no score (aprovar, monitorar, bloquear)",
        "Relatório de due diligence fiscal completo para novos fornecedores",
    ]
    for feat in features_score:
        add_bullet(doc, feat)

    # ========================================================================
    # 9. SIMULADOR
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "9. Simulador Financeiro da Reforma")

    add_body(doc,
        "O Simulador permite que o cliente compare cenários tributários antes e depois "
        "da Reforma, visualizando o impacto financeiro em diferentes operações e classificação fiscal.")

    doc.add_paragraph()
    add_heading2(doc, "Entregáveis do Simulador")
    doc.add_paragraph()

    sim_deliverables = [
        "Relatório comparativo de carga tributária por NCM (ICMS/ISS vs. IBS/CBS)",
        "Projeção de impacto anual por faixa de faturamento",
        "Análise de sensibilidade por cenário de exclusão de setor",
        "Simulação de precificação com impacto tributário incorporado",
        "Relatório executivo para tomada de decisão (PDF exportável)",
        "Comparativo de margem por produto antes e depois da reforma",
    ]
    for d in sim_deliverables:
        add_bullet(doc, d)

    doc.add_paragraph()
    add_heading2(doc, "Comparativo de Cenários")
    doc.add_paragraph()

    scenarios = [
        ("Empresa Industrial (NCM 8471)", "18,5%", "15,2%", "R$ -187.400/ano", "+2,8%"),
        ("Empresa Comercial Varejo", "13,3%", "12,5%", "R$ -62.800/ano", "+1,1%"),
        ("Prestadora de Serviços TI", "5,0%", "8,0%", "R$ +34.500/ano", "-1,4%"),
    ]

    scen_table = doc.add_table(rows=len(scenarios) + 1, cols=5)
    set_table_full_width(scen_table)
    scen_headers = ["Cenário", "Carga Atual", "Carga Reforma", "Impacto Anual", "Margem"]
    for i, h in enumerate(scen_headers):
        set_cell_text(scen_table.cell(0, i), h, bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(scen_table)
    for r_idx, (cenario, atual, reforma, impacto, margem) in enumerate(scenarios, 1):
        set_cell_text(scen_table.cell(r_idx, 0), cenario, bold=True)
        set_cell_text(scen_table.cell(r_idx, 1), atual, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(scen_table.cell(r_idx, 2), reforma, align=WD_ALIGN_PARAGRAPH.CENTER)
        impact_color = GREEN if impacto.startswith("R$ -") else RED
        set_cell_text(scen_table.cell(r_idx, 3), impacto, bold=True, color=impact_color,
                      align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(scen_table.cell(r_idx, 4), margem, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_table(scen_table)

    doc.add_paragraph()
    add_highlight_box(doc,
        "Produto derivado: \"Diagnóstico Reforma Tributária\" — Relatório personalizado "
        "vendido como produto one-time (R$ 5.000 - R$ 15.000) com análise detalhada "
        "do impacto da reforma na operação do cliente. Potencial de receita rápida "
        "antes mesmo do lançamento do portal completo.")

    # ========================================================================
    # 10. AUDITORIA PREVENTIVA
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "10. Auditoria Preventiva")

    add_body(doc,
        "A Auditoria Preventiva atua em cada etapa do ciclo fiscal, verificando e alertando "
        "antes que problemas se consolidem. Diferente da auditoria tradicional (post-facto), "
        "este módulo intercepta riscos em tempo real.")

    doc.add_paragraph()

    add_highlight_box(doc,
        "Alerta: Fornecedor XYZ Ltda (CNPJ 12.345.678/0001-90) apresenta score fiscal "
        "de 28/100. Créditos de R$ 8.750 em risco de bloqueio. Recomendação: "
        "solicitar CND antes de confirmar a compra programada para 15/09/2026.",
        bg_hex="FEE2E2")

    doc.add_paragraph()
    add_heading2(doc, "Momentos de Verificação")
    doc.add_paragraph()

    audit_moments = [
        ("Pré-compra", "Verifica score fiscal do fornecedor e viabilidade de crédito antes da aprovação da compra",
         "Bloqueio automático de compra com fornecedor de alto risco"),
        ("Recebimento da NF", "Valida XML/NF-e contra regras fiscais (NCM, CFOP, CST) no momento do recebimento",
         "Rejeição automática de documentos com divergência"),
        ("Classificação Fiscal", "Monitora alterações de NCM/CFOP que podem impactar crédito tributário",
         "Alerta de reclassificação com impacto financeiro calculado"),
        ("Prazo de Crédito", "Acompanha prazos de aproveitamento de créditos e datas de expiração",
         "Notificação automática 30 dias antes do vencimento"),
    ]

    audit_table = doc.add_table(rows=len(audit_moments) + 1, cols=3)
    set_table_full_width(audit_table)
    set_cell_text(audit_table.cell(0, 0), "Momento", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(audit_table.cell(0, 1), "Verificação", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(audit_table.cell(0, 2), "Ação", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(audit_table)
    for r_idx, (momento, verificacao, acao) in enumerate(audit_moments, 1):
        set_cell_text(audit_table.cell(r_idx, 0), momento, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(audit_table.cell(r_idx, 1), verificacao)
        set_cell_text(audit_table.cell(r_idx, 2), acao)
    style_table(audit_table)

    # ========================================================================
    # 11. ESTRUTURA DO PORTAL
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "11. Estrutura do Portal")

    add_body(doc,
        "O portal é organizado em módulos de navegação intuitivos, cada um com "
        "funcionalidades específicas voltadas para a gestão tributária no novo cenário.")

    doc.add_paragraph()

    portal_structure = [
        ("Dashboard Principal", "KPIs financeiros, gráficos de evolução, alertas prioritários e ações rápidas"),
        ("Central de Créditos IBS/CBS", "Gestão completa de créditos por status, NCM, fornecedor e período"),
        ("Auditoria de Documentos", "Análise automática de XML/NF-e com detecção de divergências e erros"),
        ("Fornecedor em Risco", "Score fiscal, histórico, comparação setorial e recomendações"),
        ("Operações sem Crédito", "Identificação de operações que não geram crédito por classificação fiscal"),
        ("Simulador da Reforma", "Cenários comparativos, projeção de impacto e relatórios executivos"),
        ("Monitor de Divergências", "Cruzamento de dados NF-e x SPED x Manifesto em tempo real"),
        ("Compliance e Eventos", "Calendário fiscal, prazos e fluxo de conformidade automatizado"),
        ("Configurações e Integrações", "API keys, conexão com ERP, regras personalizadas e preferências"),
    ]

    portal_table = doc.add_table(rows=len(portal_structure) + 1, cols=2)
    set_table_full_width(portal_table)
    set_cell_text(portal_table.cell(0, 0), "Módulo", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(portal_table.cell(0, 1), "Funcionalidades", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(portal_table)
    for r_idx, (mod, funcs) in enumerate(portal_structure, 1):
        set_cell_text(portal_table.cell(r_idx, 0), mod, bold=True)
        set_cell_text(portal_table.cell(r_idx, 1), funcs)
    style_table(portal_table)

    # ========================================================================
    # 12. MODELO DE RECEITA
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "12. Modelo de Receita")

    add_body(doc,
        "O modelo de receita combina assinaturas recorrentes (SaaS), consumo por uso "
        "e taxas de sucesso, maximizando o LTV do cliente e criando múltiplas fontes de receita.")

    doc.add_paragraph()
    add_heading2(doc, "Modelos de Monetização")
    doc.add_paragraph()

    revenue_models = [
        ("Assinatura Base", "Acesso à plataforma com módulos essenciais: dashboard, auditoria básica e alertas", "R$ 1.500/mês"),
        ("Módulos Premium", "Créditos IBS/CBS, Score Fornecedor, Simulador como add-ons", "R$ 500 - R$ 2.000/mês por módulo"),
        ("Consumo por Uso", "API de consultas e validações tributárias", "R$ 0,05 - R$ 0,15 por requisição"),
        ("B2B Contadores", "Painel multi-cliente para escritórios de contabilidade", "R$ 300 - R$ 800/mês por cliente"),
        ("Diagnóstico Reforma", "Relatório personalizado de impacto da reforma (produto one-time)", "R$ 5.000 - R$ 15.000"),
        ("Success Fee", "Taxa sobre créditos efetivamente recuperados para o cliente", "5% - 10% do valor recuperado"),
    ]

    rev_table = doc.add_table(rows=len(revenue_models) + 1, cols=3)
    set_table_full_width(rev_table)
    set_cell_text(rev_table.cell(0, 0), "Modelo", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(rev_table.cell(0, 1), "Descrição", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(rev_table.cell(0, 2), "Pricing", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(rev_table)
    for r_idx, (modelo, desc, pricing) in enumerate(revenue_models, 1):
        set_cell_text(rev_table.cell(r_idx, 0), modelo, bold=True)
        set_cell_text(rev_table.cell(r_idx, 1), desc)
        set_cell_text(rev_table.cell(r_idx, 2), pricing, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_table(rev_table)

    doc.add_paragraph()
    add_heading2(doc, "Projeção de Receita — 3 Anos")
    doc.add_paragraph()

    projection = [
        ("Ano 1", "15", "R$ 22.500", "R$ 8.000", "R$ 15.000", "R$ 455.000"),
        ("Ano 2", "50", "R$ 87.500", "R$ 35.000", "R$ 65.000", "R$ 1.187.500"),
        ("Ano 3", "120", "R$ 240.000", "R$ 95.000", "R$ 150.000", "R$ 2.685.000"),
    ]

    proj_table = doc.add_table(rows=len(projection) + 1, cols=6)
    set_table_full_width(proj_table)
    proj_headers = ["Ano", "Clientes", "MRR", "Consumo", "Success Fee", "Receita Total"]
    for i, h in enumerate(proj_headers):
        set_cell_text(proj_table.cell(0, i), h, bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(proj_table)
    for r_idx, (ano, clientes, mrr, consumo, sf, total) in enumerate(projection, 1):
        set_cell_text(proj_table.cell(r_idx, 0), ano, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(proj_table.cell(r_idx, 1), clientes, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(proj_table.cell(r_idx, 2), mrr, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(proj_table.cell(r_idx, 3), consumo, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(proj_table.cell(r_idx, 4), sf, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(proj_table.cell(r_idx, 5), total, bold=True, color=GREEN, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_table(proj_table)

    # ========================================================================
    # 13. ESCOPO TÉCNICO
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "13. Escopo Técnico")

    add_heading2(doc, "Stack Tecnológico")
    doc.add_paragraph()

    stack = [
        ("Frontend", "Next.js 14+, TypeScript, TailwindCSS, React Query, Recharts"),
        ("Backend", "Node.js (NestJS), TypeORM, PostgreSQL, Redis"),
        ("APIs Externas", "ReceitaWS, SEFAZ/NFe, SPED, CND Consultas"),
        ("Infraestrutura", "AWS (EC2, S3, RDS, CloudFront), Docker, GitHub Actions"),
        ("Automação", "Bull Queue (jobs), Cron (agendamentos), Puppeteer (scraping)"),
    ]

    stack_table = doc.add_table(rows=len(stack) + 1, cols=2)
    set_table_full_width(stack_table)
    set_cell_text(stack_table.cell(0, 0), "Camada", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(stack_table.cell(0, 1), "Tecnologias", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(stack_table)
    for r_idx, (camada, tech) in enumerate(stack, 1):
        set_cell_text(stack_table.cell(r_idx, 0), camada, bold=True)
        set_cell_text(stack_table.cell(r_idx, 1), tech)
    style_table(stack_table)

    doc.add_paragraph()
    add_heading2(doc, "Estrutura de Código")
    doc.add_paragraph()

    code_structure = [
        ("src/pages/", "Páginas do portal (dashboard, creditos, fornecedores, simulador)"),
        ("src/components/", "Componentes reutilizáveis (cards, gráficos, tabelas, modals)"),
        ("src/services/", "Serviços de negócio (auditoria, score, simulador, créditos)"),
        ("src/api/", "Rotas e controladores da API REST"),
        ("src/models/", "Modelos de dados e schemas (TypeORM entities)"),
        ("src/jobs/", "Jobs de processamento em background (filas e cron)"),
    ]

    code_table = doc.add_table(rows=len(code_structure) + 1, cols=2)
    set_table_full_width(code_table)
    set_cell_text(code_table.cell(0, 0), "Diretório", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(code_table.cell(0, 1), "Responsabilidade", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(code_table)
    for r_idx, (dir_, resp) in enumerate(code_structure, 1):
        set_cell_text(code_table.cell(r_idx, 0), dir_, bold=True)
        set_cell_text(code_table.cell(r_idx, 1), resp)
    style_table(code_table)

    doc.add_paragraph()
    add_heading2(doc, "Tipos de Dados Processados")
    doc.add_paragraph()

    data_types = [
        "XML de NF-e, NFC-e, CT-e, MDF-e",
        "Arquivos SPED (ICMS/IPI, PIS/COFINS, EFD-Contribuições)",
        " tabelas de NCM/CFOP/CST atualizadas",
        "Dados cadastrais de CNPJ via ReceitaWS",
        "Certidões Negativas de Débitos (CND)",
        "Manifestos eletrônicos de destinatários",
    ]
    for dt in data_types:
        add_bullet(doc, dt)

    doc.add_paragraph()
    add_heading2(doc, "Integrações Previstas")
    doc.add_paragraph()

    integrations = [
        "API ReceitaWS — Consulta CNPJ e CND",
        "SEFAZ/NFe — Download de XML e status de NF-e",
        "SPED Fiscal — Importação e processamento de arquivos",
        "ERPs (SAP, TOTVS, ContaAzul, Omie) — Via API REST",
        "Sistemas de Manifestação do Destinatário",
    ]
    for integ in integrations:
        add_bullet(doc, integ)

    # ========================================================================
    # 14. ESCOPO DO MVP
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "14. Escopo do MVP")

    add_heading2(doc, "Fase 1 — Módulos Nucleares (Concluídos)")
    doc.add_paragraph()

    fase1 = [
        ("Radar de Créditos IBS/CBS", "Identificação e categorização de créditos disponíveis por operação"),
        ("Auditoria de Documentos Fiscais", "Análise automática de XML/NF-e com detecção de erros e divergências"),
        ("Gestão de Créditos Condicionados", "Acompanhamento de créditos bloqueados com rotas de liberação"),
        ("Fornecedor em Risco", "Score fiscal de fornecedores com alertas automáticos"),
        ("Operações Não Reconhecidas", "Identificação de operações sem direito a crédito"),
        ("Oportunidades de Recuperação", "Central de oportunidades de recuperação financeira"),
    ]

    f1_table = doc.add_table(rows=len(fase1) + 1, cols=2)
    set_table_full_width(f1_table)
    set_cell_text(f1_table.cell(0, 0), "Módulo", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(f1_table.cell(0, 1), "Escopo", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(f1_table)
    for r_idx, (mod, escopo) in enumerate(fase1, 1):
        set_cell_text(f1_table.cell(r_idx, 0), mod, bold=True)
        set_cell_shading(f1_table.cell(r_idx, 0), GREEN_HEX)
        set_cell_text(f1_table.cell(r_idx, 1), escopo)
    style_table(f1_table)

    doc.add_paragraph()
    add_heading2(doc, "Fase 2 — Expansão (Planejados)")
    doc.add_paragraph()

    fase2 = [
        ("Simulador da Reforma", "Cenários comparativos antes/depois com impacto financeiro"),
        ("Precificação Tributária", "Impacto tributário no preço de venda por NCM"),
        ("Compliance e Eventos", "Central de eventos fiscais com calendário e prazos"),
        ("Uso e Consumo Pessoal", "Identificação de operações sem crédito por natureza"),
        ("Painel do Contador", "Visão multi-cliente com white-label para escritórios"),
    ]

    f2_table = doc.add_table(rows=len(fase2) + 1, cols=2)
    set_table_full_width(f2_table)
    set_cell_text(f2_table.cell(0, 0), "Módulo", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_cell_text(f2_table.cell(0, 1), "Escopo", bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(f2_table)
    for r_idx, (mod, escopo) in enumerate(fase2, 1):
        set_cell_text(f2_table.cell(r_idx, 0), mod, bold=True)
        set_cell_shading(f2_table.cell(r_idx, 0), YELLOW_HEX)
        set_cell_text(f2_table.cell(r_idx, 1), escopo)
    style_table(f2_table)

    # ========================================================================
    # 15. ROADMAP
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "15. Roadmap")

    add_body(doc,
        "O roadmap prevê 4 fases ao longo de 12 meses, com entregas incrementais "
        "que permitem validar valor de negócio desde o primeiro mês.")

    doc.add_paragraph()

    roadmap_phases = [
        ("Fase 1 — Foundation", "Meses 1-3",
         "Dashboard, Radar de Créditos, Auditoria de NF-e, Gestão de Créditos, Score Fornecedor, MVP funcional",
         "Validação do produto com 3 clientes piloto e primeiro revenue"),
        ("Fase 2 — Expansion", "Meses 4-6",
         "Simulador da Reforma, Precificação Tributária, API Pública, Integrações com ERP",
         "Expansão para 15 clientes, lançamento do modelo de assinatura"),
        ("Fase 3 — Scale", "Meses 7-9",
         "Compliance e Eventos, Uso/Consumo Pessoal, Relatórios avançados, White-label Contadores",
         "50 clientes ativos, receita recorrente estável, modelo B2B validado"),
        ("Fase 4 — Optimize", "Meses 10-12",
         "Machine Learning para score, automação avançada, marketplace de serviços, mobile app",
         "120 clientes, rentabilidade operacional, preparação para série A"),
    ]

    rm_table = doc.add_table(rows=len(roadmap_phases) + 1, cols=4)
    set_table_full_width(rm_table)
    rm_headers = ["Fase", "Período", "Entregáveis", "Valor de Negócio"]
    for i, h in enumerate(rm_headers):
        set_cell_text(rm_table.cell(0, i), h, bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(rm_table)
    for r_idx, (fase, periodo, entregas, valor) in enumerate(roadmap_phases, 1):
        set_cell_text(rm_table.cell(r_idx, 0), fase, bold=True)
        set_cell_text(rm_table.cell(r_idx, 1), periodo, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(rm_table.cell(r_idx, 2), entregas)
        set_cell_text(rm_table.cell(r_idx, 3), valor)
    style_table(rm_table)

    # ========================================================================
    # 16. PRÓXIMOS PASSOS
    # ========================================================================
    doc.add_page_break()
    add_heading1(doc, "16. Próximos Passos")

    add_body(doc,
        "A seguir, as ações prioritárias para iniciar a execução do projeto e validar "
        "o modelo de negócio nos primeiros 90 dias.")

    doc.add_paragraph()

    next_steps = [
        ("1", "Finalizar onboarding dos 3 clientes piloto para validação do MVP", "Produto / Comercial", "15 dias", "Crítica"),
        ("2", "Integrar fontes de dados fiscais (SEFAZ, SPED) para alimentar o portal", "Tech Lead", "30 dias", "Alta"),
        ("3", "Implementar módulo de Score Fiscal do Fornecedor com dados reais", "Backend / Dados", "30 dias", "Alta"),
        ("4", "Configurar pipeline de processamento de XML/NF-e automatizado", "Engenharia de Dados", "30 dias", "Alta"),
        ("5", "Desenvolver relatório executivo para apresentação ao cliente final", "Produto / UX", "20 dias", "Média"),
        ("6", "Definir pricing final e contratos de assinatura", "Comercial / Financeiro", "25 dias", "Alta"),
        ("7", "Lançar campanha de pré-venda do \"Diagnóstico Reforma Tributária\"", "Marketing / Comercial", "15 dias", "Média"),
        ("8", "Apresentar demo executiva para diretores de 10 empresas-alvo", "Comercial / CEO", "45 dias", "Crítica"),
    ]

    ns_table = doc.add_table(rows=len(next_steps) + 1, cols=5)
    set_table_full_width(ns_table)
    ns_headers = ["#", "Ação", "Responsável", "Prazo", "Prioridade"]
    for i, h in enumerate(ns_headers):
        set_cell_text(ns_table.cell(0, i), h, bold=True, color=WHITE, align=WD_ALIGN_PARAGRAPH.CENTER)
    style_header_row(ns_table)
    for r_idx, (num, acao, resp, prazo, prio) in enumerate(next_steps, 1):
        set_cell_text(ns_table.cell(r_idx, 0), num, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(ns_table.cell(r_idx, 1), acao)
        set_cell_text(ns_table.cell(r_idx, 2), resp, align=WD_ALIGN_PARAGRAPH.CENTER)
        set_cell_text(ns_table.cell(r_idx, 3), prazo, align=WD_ALIGN_PARAGRAPH.CENTER)
        prio_color = RED if prio == "Crítica" else (YELLOW if prio == "Alta" else GREEN)
        set_cell_text(ns_table.cell(r_idx, 4), prio, bold=True, color=prio_color,
                      align=WD_ALIGN_PARAGRAPH.CENTER)
    style_table(ns_table)

    doc.add_paragraph()
    add_highlight_box(doc,
        "Meta: Em 90 dias, ter o MVP validado com 3 clientes piloto, "
        "primeira receita recorrente booked e pipeline de 10 empresas qualificadas "
        "para expansão. O objetivo é provar o modelo de negócio e preparar "
        "para escalar no segundo trimestre.")

    # ── Save ────────────────────────────────────────────────────────────────
    doc.save(OUTPUT_PATH)
    print(f"Documento gerado com sucesso: {OUTPUT_PATH}")
    return OUTPUT_PATH


if __name__ == "__main__":
    generate()
