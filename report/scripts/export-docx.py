import os
import re
from PIL import Image
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

REPORT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT_FILES = [
    os.path.join(REPORT_DIR, "chapters", "CHUONG_1_CO_SO_LY_THUYET.md"),
    os.path.join(REPORT_DIR, "chapters", "CHUONG_2_KHAO_SAT_VA_PHAN_TICH.md"),
    os.path.join(REPORT_DIR, "chapters", "CHUONG_3_THIET_KE_HE_THONG.md"),
    os.path.join(REPORT_DIR, "chapters", "CHUONG_4_TRIEN_KHAI.md"),
]
OUTPUT_DOCX = os.path.join(REPORT_DIR, "deliverables", "Bao_Cao_DATN_Nha_Tro_826.docx")


def set_cell_shading(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill_hex)
    tcPr.append(shd)


def add_inline_formatted_runs(paragraph, text, base_size=13):
    pattern = re.compile(r"(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)")
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            r = paragraph.add_run(text[pos : m.start()])
            r.font.name = "Times New Roman"
            r.font.size = Pt(base_size)
        tok = m.group(0)
        if tok.startswith("**") and tok.endswith("**"):
            r = paragraph.add_run(tok[2:-2])
            r.bold = True
            r.font.name = "Times New Roman"
            r.font.size = Pt(base_size)
        elif tok.startswith("`") and tok.endswith("`"):
            r = paragraph.add_run(tok[1:-1])
            r.font.name = "Consolas"
            r.font.size = Pt(max(base_size - 2, 10))
        elif tok.startswith("*") and tok.endswith("*"):
            r = paragraph.add_run(tok[1:-1])
            r.italic = True
            r.font.name = "Times New Roman"
            r.font.size = Pt(base_size)
        pos = m.end()
    if pos < len(text):
        r = paragraph.add_run(text[pos:])
        r.font.name = "Times New Roman"
        r.font.size = Pt(base_size)


def add_cover_page(doc):
    def centered(text, size=14, bold=False, space_after=6, color=None):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = 1.25
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(size)
        r.bold = bold
        if color:
            r.font.color.rgb = color
        return p

    centered("ĐẠI HỌC THÁI NGUYÊN", 14, True, 2)
    centered("TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG", 14, True, 36)
    centered("BÁO CÁO ĐỒ ÁN TỐT NGHIỆP", 22, True, 18, RGBColor(0x1B, 0x36, 0x5D))
    centered("ĐỀ TÀI:", 14, True, 8)
    centered(
        "XÂY DỰNG HỆ THỐNG QUẢN LÝ VÀ HỖ TRỢ TƯ VẤN THUÊ PHÒNG TRỌ TÍCH HỢP CHATBOT AI",
        16,
        True,
        6,
        RGBColor(0x0F, 0x4C, 0x81),
    )
    centered(
        "(Áp dụng thực tế tại Nhà trọ 826, phường Phan Đình Phùng, TP. Thái Nguyên)",
        13,
        False,
        48,
    )

    info_lines = [
        ("Sinh viên thực hiện:", "Nguyễn Văn Nghiệp (MSSV: DTC235180135)"),
        ("Lớp / Khoa:", "KTPM K22B — Khoa Công nghệ thông tin"),
        ("Liên hệ sinh viên:", "0369695642 | dtc235180135@ictu.edu.vn"),
        ("Giảng viên hướng dẫn:", "PGS.TS Nguyễn Văn Núi — Bộ môn CNPM"),
        ("Thời gian thực hiện:", "10 tuần (12/11/2026 → 21/01/2027)"),
        ("Bản cập nhật 23/12/2026:", "https://nhatro-826.vercel.app (nghiệm thu từng phần)"),
        ("Mã nguồn GitHub:", "https://github.com/minhnghiep2k5-blip/nhatro-826"),
    ]
    tbl = doc.add_table(rows=len(info_lines), cols=2)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, (k, v) in enumerate(info_lines):
        row = tbl.rows[idx]
        c0, c1 = row.cells[0], row.cells[1]
        c0.width = Cm(6.0)
        c1.width = Cm(9.5)
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(k)
        r0.bold = True
        r0.font.name = "Times New Roman"
        r0.font.size = Pt(13)
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(v)
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(13)

    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(24)
    centered("THÁI NGUYÊN — NĂM 2026", 13, True, 0)
    doc.add_page_break()


def flush_table(doc, table_lines):
    rows = []
    for line in table_lines:
        stripped = line.strip().strip("|")
        cells = [c.strip().replace(r"\|", "|") for c in re.split(r"(?<!\\)\|", stripped)]
        if all(re.fullmatch(r":?-{2,}:?", c.replace(" ", "")) for c in cells):
            continue
        rows.append(cells)
    if not rows:
        return
    num_cols = max(len(r) for r in rows)
    tbl = doc.add_table(rows=len(rows), cols=num_cols)
    tbl.style = "Table Grid"
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    widths = None
    if num_cols == 5 and rows[0][0].strip() == "Mã FR":
        widths = [1.2, 4.2, 1.7, 1.5, 6.9]
    elif num_cols == 5 and rows[0][-1].strip() == "Tuần kiểm chứng":
        widths = [1.3, 2.0, 4.5, 6.5, 1.2]
    elif num_cols == 5 and rows[0][0].strip() == "UC":
        widths = [1.8, 3.0, 4.0, 5.0, 1.7]
    if num_cols == 2 and rows[0][0].strip() == "Bảng/đối tượng":
        widths = [4.0, 11.5]
    if widths:
        tbl.autofit = False
        for column, width in zip(tbl.columns, widths):
            column.width = Cm(width)
    for r_idx, row_data in enumerate(rows):
        row = tbl.rows[r_idx]
        if num_cols >= 3 or rows[0][0].strip() == "Bảng/đối tượng":
            row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        if r_idx == 0:
            row._tr.get_or_add_trPr().append(OxmlElement("w:tblHeader"))
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    paragraph.paragraph_format.keep_with_next = True
        for c_idx in range(num_cols):
            val = row_data[c_idx] if c_idx < len(row_data) else ""
            cell = row.cells[c_idx]
            if widths:
                cell.width = Cm(widths[c_idx])
            if num_cols == 2 and rows[0][0].strip().lower() in ("thuộc tính", "thông tin"):
                cell.width = Cm(4.0) if c_idx == 0 else Cm(11.5)
            lines = [seg.strip() for seg in re.split(r"<br\s*/?>", val)]
            if not lines:
                lines = [""]
            for l_idx, line_txt in enumerate(lines):
                p = cell.paragraphs[0] if l_idx == 0 else cell.add_paragraph()
                p.paragraph_format.space_before = Pt(2)
                p.paragraph_format.space_after = Pt(2)
                p.paragraph_format.line_spacing = 1.15
                if r_idx == 0:
                    if l_idx == 0:
                        set_cell_shading(cell, "D9E2F3")
                    r = p.add_run(line_txt.replace("**", ""))
                    r.bold = True
                    r.font.name = "Times New Roman"
                    r.font.size = Pt(10.5 if widths else 11.5)
                else:
                    add_inline_formatted_runs(p, line_txt, base_size=10.5 if widths else 11.5)
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)


def parse_markdown_into_doc(doc, md_text):
    lines = md_text.splitlines()
    in_code = False
    code_buf = []
    table_buf = []

    def flush_pending_table():
        nonlocal table_buf
        if table_buf:
            flush_table(doc, table_buf)
            table_buf = []

    for raw_line in lines:
        line = raw_line.rstrip()

        if line.strip().startswith("```"):
            flush_pending_table()
            if in_code:
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Cm(0.8)
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.space_after = Pt(6)
                r = p.add_run("\n".join(code_buf))
                r.font.name = "Consolas"
                r.font.size = Pt(10)
                code_buf = []
                in_code = False
            else:
                in_code = True
            continue

        if in_code:
            code_buf.append(line)
            continue

        if line.strip().startswith("|") and line.strip().endswith("|"):
            table_buf.append(line)
            continue
        else:
            flush_pending_table()

        if not line.strip() or line.strip() == "---":
            continue

        if line.startswith("# CHƯƠNG "):
            line = "#" + line
        elif line.startswith("# "):
            continue

        if line.startswith("## "):
            title = line[3:].strip().replace("*", "")
            h = doc.add_heading(title, level=1)
            if title.startswith(("CHƯƠNG ", "KẾT LUẬN", "TÀI LIỆU", "PHỤ LỤC")):
                h.paragraph_format.page_break_before = True
            h.alignment = WD_ALIGN_PARAGRAPH.CENTER if title.startswith(("CHƯƠNG ", "LỜI MỞ ĐẦU", "KẾT LUẬN", "TÀI LIỆU", "PHỤ LỤC")) else WD_ALIGN_PARAGRAPH.LEFT
            for r in h.runs:
                r.font.name = "Times New Roman"
                r.font.size = Pt(15)
                r.bold = True
                r.font.color.rgb = RGBColor(0x1B, 0x36, 0x5D)
            continue

        if line.startswith("### "):
            h = doc.add_heading(line[4:].strip(), level=2)
            for r in h.runs:
                r.font.name = "Times New Roman"
                r.font.size = Pt(13.5)
                r.bold = True
                r.font.color.rgb = RGBColor(0x0F, 0x4C, 0x81)
            continue

        if line.startswith("#### "):
            h = doc.add_heading(line[5:].strip(), level=3)
            for r in h.runs:
                r.font.name = "Times New Roman"
                r.font.size = Pt(13)
                r.bold = True
                r.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)
            continue

        img_match = re.match(r"^!\[(.*?)\]\((.*?)\)$", line.strip())
        if img_match:
            caption = img_match.group(1).strip()
            rel_path = img_match.group(2).strip()
            img_path = rel_path if os.path.isabs(rel_path) else os.path.join(REPORT_DIR, "chapters", rel_path)
            if os.path.exists(img_path):
                p_img = doc.add_paragraph()
                p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p_img.paragraph_format.space_before = Pt(6)
                p_img.paragraph_format.space_after = Pt(2)
                p_img.paragraph_format.keep_with_next = bool(caption)
                with Image.open(img_path) as figure:
                    w, h = figure.size
                picture_width = min(15.5, 21.0 * w / h)
                p_img.add_run().add_picture(img_path, width=Cm(picture_width))
                if caption:
                    p_cap = doc.add_paragraph()
                    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    p_cap.paragraph_format.space_after = Pt(8)
                    rc = p_cap.add_run(caption)
                    rc.italic = True
                    rc.font.name = "Times New Roman"
                    rc.font.size = Pt(11.5)
            continue

        if line.startswith("> "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.8)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.line_spacing = 1.25
            add_inline_formatted_runs(p, line[2:].strip(), base_size=12.5)
            continue

        bullet_match = re.match(r"^(\s*)[-*]\s+(.*)$", line)
        if bullet_match:
            indent_level = len(bullet_match.group(1)) // 2
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.left_indent = Cm(1.0 + indent_level * 0.6)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.line_spacing = 1.3
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            add_inline_formatted_runs(p, bullet_match.group(2).strip(), base_size=13)
            continue

        num_match = re.match(r"^(\s*)\d+\.\s+(.*)$", line)
        if num_match:
            indent_level = len(num_match.group(1)) // 2
            p = doc.add_paragraph(style="List Number")
            p.paragraph_format.left_indent = Cm(1.0 + indent_level * 0.6)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.line_spacing = 1.3
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            add_inline_formatted_runs(p, num_match.group(2).strip(), base_size=13)
            continue

        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.first_line_indent = Cm(1.0)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing = 1.3
        add_inline_formatted_runs(p, line.strip(), base_size=13)

    flush_pending_table()


def main():
    doc = Document()
    for section in doc.sections:
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.left_margin = Cm(3.5)
        section.right_margin = Cm(2.0)

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(13)
    for style_name in ("Normal", "Heading 1", "Heading 2", "Heading 3", "List Bullet", "List Number"):
        style = doc.styles[style_name]
        style.font.name = "Times New Roman"
        fonts = style.element.get_or_add_rPr().get_or_add_rFonts()
        for attr in ("asciiTheme", "hAnsiTheme", "eastAsiaTheme", "cstheme"):
            fonts.attrib.pop(qn("w:" + attr), None)
    footer = doc.sections[0].footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    footer._p.append(field)

    add_cover_page(doc)

    for path in INPUT_FILES:
        with open(path, "r", encoding="utf-8") as f:
            parse_markdown_into_doc(doc, f.read())

    doc.save(OUTPUT_DOCX)
    print(f"Saved Word report: {OUTPUT_DOCX} ({os.path.getsize(OUTPUT_DOCX)} bytes)")


if __name__ == "__main__":
    main()
