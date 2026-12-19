"""Export the reviewed weekly summaries using the user-authorized local Python."""
from pathlib import Path
import re
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'weekly/NOI_DUNG_WORD_TUAN_7_8.md'


def table(doc, lines):
    rows = [[c.strip() for c in line.strip().strip('|').split('|')] for line in lines]
    rows = [row for row in rows if not all(re.fullmatch(r'[:\- ]+', c) for c in row)]
    t = doc.add_table(rows=0, cols=3)
    t.style = 'Table Grid'
    t.autofit = False
    widths = [1.4, 6.6, 8.0]
    for col, width in zip(t.columns, widths):
        col.width = Cm(width)
    for i, row in enumerate(rows):
        tr = t.add_row()
        tr._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
        if i == 0:
            tr._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
        for cell, text, width in zip(tr.cells, row, widths):
            cell.width = Cm(width)
            cell.text = text
            for p in cell.paragraphs:
                p.paragraph_format.space_after = Pt(4)
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.line_spacing = 1.05
                for r in p.runs:
                    r.font.size = Pt(10.5)
                    r.bold = i == 0


def build(week, body):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.top_margin = sec.bottom_margin = Cm(2)
    sec.left_margin = Cm(2.5)
    sec.right_margin = Cm(2)
    sec.header_distance = sec.footer_distance = Cm(1)
    for name, size in [('Normal', 12), ('Title', 20), ('Heading 1', 14)]:
        style = doc.styles[name]
        style.font.name = 'Times New Roman'
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor(0, 0, 0)
        fonts = style.element.get_or_add_rPr().get_or_add_rFonts()
        for key in list(fonts.attrib):
            if key.endswith('Theme'):
                del fonts.attrib[key]
        for key in ('ascii', 'hAnsi', 'eastAsia', 'cs'):
            fonts.set(qn('w:' + key), 'Times New Roman')
    for style in doc.styles:
        for border in list(style.element.iter(qn('w:pBdr'))):
            border.getparent().remove(border)
    normal = doc.styles['Normal'].paragraph_format
    normal.space_after = Pt(7)
    normal.line_spacing = 1.15
    normal.widow_control = True
    doc.styles['Heading 1'].paragraph_format.keep_with_next = True
    sec.header.paragraphs[0].text = 'NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ ĐỒ ÁN TỐT NGHIỆP'
    for r in sec.header.paragraphs[0].runs:
        r.font.name = 'Times New Roman'
        r.font.size = Pt(9)
    footer = sec.footer.paragraphs[0]
    footer.alignment = 2
    footer.add_run(f'Tuần {week} · Trang ')
    field = OxmlElement('w:fldSimple')
    field.set(qn('w:instr'), 'PAGE')
    footer._p.append(field)
    doc.add_paragraph(f'Báo cáo tiến độ tuần {week}', 'Title')
    doc.add_paragraph('Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ\ntích hợp Chatbot AI cho Nhà trọ 826')
    p = doc.add_paragraph()
    p.add_run('Sinh viên: ').bold = True
    p.add_run('Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B\n')
    p.add_run('Giảng viên hướng dẫn: ').bold = True
    p.add_run('PGS.TS Nguyễn Văn Núi\n')
    p.add_run('Ngày chốt số liệu: ').bold = True
    p.add_run('18/12/2026 · Ngày xuất báo cáo: 19/12/2026')
    doc.add_paragraph('Báo cáo tổng hợp phần đã triển khai, kết quả kiểm chứng và nội dung còn mở theo đề cương H01. Hồ sơ thử nghiệm và phỏng vấn chủ trọ là mô phỏng, không phải xác nhận thực địa. Nước áp dụng 15.000 đồng/phòng/tháng theo yêu cầu người dùng.')
    pending = []
    for line in body.strip().splitlines() + ['']:
        if line.startswith('|'):
            pending.append(line)
            continue
        if pending:
            table(doc, pending)
            pending = []
        if not line.strip():
            continue
        if line.startswith('### '):
            if (week == 7 and line[4:] == 'Ví dụ đối soát') or (week == 8 and line[4:] == 'Lỗi đã sửa và kiểm hồi quy'):
                doc.add_page_break()
            doc.add_heading(line[4:], 1)
        elif line.startswith('- '):
            doc.add_paragraph(line[2:], 'List Bullet')
        else:
            line = line.replace('Bản Word này chỉ được đánh dấu đã xuất sau khi tạo tệp và kiểm trực quan bản render.', 'Kết quả đạt trong báo cáo giới hạn theo môi trường và phạm vi kiểm chứng đã nêu; chưa nghiệm thu toàn bộ tuần 8.')
            doc.add_paragraph(line)
    doc.add_heading('Tài liệu đối chiếu', 1)
    doc.add_paragraph(f'Nguồn chi tiết: report/weekly/TUAN_{week}_' + ('TICH_HOP_NGHIEP_VU.md' if week == 7 else 'KIEM_THU_VA_SUA_LOI.md') + '. Các tệp bằng chứng nêu trong báo cáo nằm trong thư mục tasks của dự án. Kịch bản trình diễn: report/weekly/DEMO_TUAN_7_8.md. Báo cáo không chứa khóa API hoặc mật khẩu hosting.')
    doc.core_properties.title = f'Báo cáo tiến độ tuần {week} Nhà trọ 826'
    doc.core_properties.author = 'Nguyễn Văn Nghiệp'
    doc.core_properties.subject = 'Báo cáo tiến độ theo đề cương H01, số liệu chốt ngày 18/12/2026'
    out = ROOT / f'deliverables/Bao_Cao_Tien_Do_Tuan_{week}_Nha_Tro_826.docx'
    doc.save(out)
    print(out)


if __name__ == '__main__':
    text = SOURCE.read_text(encoding='utf-8')
    seven, eight = text.split('## Báo cáo tuần 7\n', 1)[1].split('## Báo cáo tuần 8\n', 1)
    build(7, seven)
    build(8, eight)
