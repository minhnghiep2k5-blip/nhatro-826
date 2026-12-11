"""Build week 4 progress report from the established weekly report layout."""
from pathlib import Path
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

R = Path(__file__).resolve().parents[1]

def build():
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.top_margin = sec.bottom_margin = Cm(2)
    sec.left_margin, sec.right_margin = Cm(2.5), Cm(2)
    for style in doc.styles:
        for border in list(style.element.iter(qn('w:pBdr'))):
            border.getparent().remove(border)
    for name, size in [('Normal', 12), ('Title', 19), ('Heading 1', 14)]:
        style = doc.styles[name]
        style.font.name = 'Times New Roman'
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor(0, 0, 0)
    doc.styles['Normal'].paragraph_format.space_after = Pt(6)
    doc.styles['Normal'].paragraph_format.line_spacing = 1.1
    sec.header.paragraphs[0].text = 'NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ TUẦN 4'
    footer = sec.footer.paragraphs[0]
    footer.alignment = 2
    footer.add_run('Trang ')
    field = OxmlElement('w:fldSimple')
    field.set(qn('w:instr'), 'PAGE')
    footer._p.append(field)
    def p(text): doc.add_paragraph(text)
    def h(text): doc.add_heading(text, 1)
    def table(headers, rows, widths):
        t = doc.add_table(rows=1, cols=len(headers))
        t.style = 'Table Grid'
        t.autofit = False
        for col, width in zip(t.columns, widths): col.width = Cm(width)
        for cell, text in zip(t.rows[0].cells, headers): cell.text = text
        t.rows[0]._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
        for row in rows:
            for cell, text in zip(t.add_row().cells, row): cell.text = text
        for row in t.rows:
            row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
            for cell, width in zip(row.cells, widths):
                cell.width = Cm(width)
                for para in cell.paragraphs:
                    para.paragraph_format.space_after = Pt(4)
                    for run in para.runs: run.font.size = Pt(11)
    doc.add_paragraph('BÁO CÁO TIẾN ĐỘ TUẦN 4', 'Title')
    p('Thiết kế dữ liệu kiến trúc và phương án tích hợp AI theo H01')
    table(['Thông tin', 'Nội dung'], [
        ('Sinh viên', 'Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B'),
        ('GVHD', 'PGS.TS Nguyễn Văn Núi'),
        ('Lịch kế hoạch', '03–09/12/2026'),
        ('Ngày cập nhật thực tế', '11/12/2026'),
        ('Phạm vi H01', 'Tuần 4 mục 9; PI 2.1 và 2.2 mục 7; triển khai sớm một phần TD-04'),
    ], [4, 12.5])
    h('1 Kết quả và căn cứ')
    p('Đã đối chiếu thiết kế với 24 bảng nghiệp vụ, 34 khóa ngoại và 8 CHECK của MySQL cục bộ; vẽ lại sơ đồ lớp, ERD tổng quan và năm hình nhóm, kiến trúc thành phần và luồng AI. Từ điển dữ liệu ghi đủ cột, kiểu, NULL, khóa và chỉ mục theo metadata.')
    p('Đã chốt sáu quyết định thiết kế TK-01..06 cho gia hạn, ngày tính tiền, điện bàn giao, nước đổi khách, quyết toán và giữ chỗ. Cấu trúc đích dự kiến thêm bốn bảng; chưa chạy migration hoặc coi chúng là bảng đang tồn tại.')
    p('Đã sửa hủy hóa đơn dùng transaction và khóa cùng dòng với thu tiền; thêm chặn số tiền đã nhận và lý do rỗng. Toàn bộ 54/54 unit test đạt, backend build và lint hai tệp sửa đạt. Chưa thay thế kiểm tranh chấp thật trên MySQL.')
    h('2 Giới hạn nguồn dữ liệu')
    p('Căn cứ H01, yêu cầu tuần 2, đặc tả tuần 3 và PV-MP-01. Phỏng vấn chủ trọ là mô phỏng; không giả chữ ký hoặc xác nhận thực địa. Nước 15.000 đồng/phòng/tháng do người dùng xác nhận. Quy tắc phân bổ, planned và closing là thiết kế mô phỏng để triển khai tiếp.')
    p('PI 2.3 thuộc tuần 5: sáu mockup sẽ được rà theo thiết kế mới. Không ghi hoàn tất toàn bộ PI 3.x hoặc hosting từ kết quả tài liệu tuần 4.')
    doc.add_page_break()
    h('3 Thiết kế dữ liệu theo PI 2.1')
    p('24 bảng nghiệp vụ được chia thành tài khoản, phòng, yêu cầu và hợp đồng, thu tiền, AI và hệ thống. Hai bảng migrations/typeorm_metadata chỉ phục vụ kỹ thuật. Hình dưới là nhóm hợp đồng; sơ đồ đầy đủ và nguồn SVG/DOT nằm trong report/diagrams.')
    doc.add_picture(str(R/'images/week4_erd_contracts.png'), width=Cm(14))
    p('Bội số phản ánh FK/NULL/UNIQUE hiện hành. Thuộc tính trên hình được rút gọn; dữ liệu đầy đủ ở share-docs/DATABASE_DICTIONARY_WEEK4.md. Quan hệ ra ngoài nhóm xem ERD tổng quan. Một số quy tắc nghiệp vụ vẫn kiểm ở service, không mặc định đã có CHECK/UNIQUE.')
    doc.add_page_break()
    h('4 Kiến trúc và AI theo PI 2.2')
    doc.add_picture(str(R/'images/uml_2_kien_truc_soa.png'), width=Cm(16.5))
    p('NestJS là modular monolith có ranh giới dịch vụ và Web API theo định hướng SOA; không phải chín microservice độc lập. Client gọi API; API kiểm quyền, điều phối nghiệp vụ và truy cập MySQL. LLM không được kết nối SQL trực tiếp hoặc tự xác định userId để đọc dữ liệu cá nhân.')
    p('AI dùng công cụ đọc phòng, giá, tri thức và dữ liệu của người dùng có quyền. Provider lỗi/thiếu cấu hình dùng fallback có căn cứ. Kho tri thức hiện dùng SQL/FULLTEXT; SSE chia câu trả lời đã hoàn tất, chưa phải streaming token trực tiếp từ provider.')
    p('Hosting dự kiến Vercel + Render + Aiven. Migrations, CA/TLS, persistent storage, SMTP, provider và backup cần kiểm riêng; việc website mở được không chứng minh tất cả đã cấu hình đúng.')
    doc.add_page_break()
    h('5 Quyết định nghiệp vụ cần triển khai')
    table(['Mã', 'Quyết định thiết kế'], [
        ('TK-01', 'Ngày kết thúc tính bao gồm; gia hạn bắt đầu ngày kế tiếp. Gia hạn sớm lưu planned; kích hoạt khi đủ chỉ số bàn giao, không ended hợp đồng cũ trước hạn.'),
        ('TK-02', 'Tiền phòng theo giao của kỳ và ngày ở thực; chọn cả hợp đồng đã kết thúc khi lập bù. Điện dùng mốc thực tế trong meter_events; snapshot giá cuối đoạn theo quy ước mô phỏng.'),
        ('TK-03', 'Một quỹ nước 15.000 đồng/phòng/tháng có khách. Nếu đổi khách, phân bổ theo ngày có khách, tổng đúng 15.000; chốt cuối kỳ. Tháng trống toàn bộ không thu khách.'),
        ('TK-04', 'Quyết toán chỉ tính khoản chưa có hóa đơn; cọc ghi theo thực nhận và sổ đối soát. Chưa chốt nước thì closing, chưa tuyên bố quyết toán hoàn tất.'),
        ('TK-05', 'Hủy/thu dùng cùng khóa; giữ cancelled và snapshot, liên kết hóa đơn thay thế. Nhật ký tài chính và hoàn tác có lý do; rà tiếp updateDraft/issue/xóa thu.'),
        ('TK-06', 'Một request mở/khách/phòng bằng khóa unique; phòng có chủ giữ chỗ rõ. Gửi/duyệt/tạo hợp đồng cùng quy tắc khóa; từ chối request khác không giải phóng giữ chỗ.'),
    ], [2, 14.5])
    h('Ví dụ kiểm tra thiết kế')
    p('Tháng 12 có 31 ngày, giá 3.100.000 và ở 16–25/12: 10 ngày, tiền phòng 1.000.000. Hai hợp đồng ở 10 và 20 ngày: nước phân bổ 5.000 và 10.000. Hai hợp đồng ở 7 và 8 ngày, còn lại trống: nước 7.000 và 8.000. Không nhân theo số người.')
    p('Bộ TK-T01..13 quy định đầu vào/kết quả cho ngày nối tiếp, năm nhuận, điện, nước, tranh chấp, quyền lịch sử và AI. Ngoài phần hủy đã unit test, các ca thiết kế chưa được ghi đạt trước khi triển khai.')
    doc.add_page_break()
    h('6 Triển khai sớm và kiểm chứng')
    table(['Nội dung', 'Kết quả'], [
        ('Trước sửa', 'Bộ 9 ca mới có 4 lỗi: chưa dùng transaction/khóa, chưa chặn paidAmount dương hoặc lý do toàn khoảng trắng.'),
        ('Sau sửa', 'InvoiceService.cancel khóa invoice trong transaction, kiểm draft/unpaid và paidAmount=0, lưu lý do đã trim. Bộ mới đạt 9/9; toàn bộ 54/54 test trong 9 suite đạt.'),
        ('Build và lint', 'Backend npm run build đạt. ESLint invoice.service.ts và invoice-cancel.service.spec.ts đạt. Không tuyên bố đã lint toàn bộ backend.'),
        ('Dữ liệu demo', '11 phòng active chưa có room_amenities; tên P103/P201/P204 không đủ chứng minh tiện ích. R98620 cần phân loại nguồn. Không tự sửa hoặc seed dữ liệu.'),
        ('Phạm vi giới hạn', 'Unit test dùng mock, chưa chạy hai kết nối MySQL cạnh tranh. Schema và dữ liệu đang dùng không bị thay đổi. Chưa deploy bản sửa tuần 4 lên hosting.'),
    ], [4, 12.5])
    h('7 Công việc nối tiếp')
    p('Tuần 5: đối chiếu sáu mockup, planned/closing, giữ chỗ và khoản nước chờ chốt. Tuần 6–7: triển khai TK-01..06 theo phụ thuộc, sau kiểm dữ liệu, backup và restore thử. Tuần 8: kiểm E2E, cạnh tranh, rollback và hiệu năng. Tuần 9: xác nhận hosting/provider và lưu trữ bền vững.')
    p('TD-02/03/04/11 đã có quyết định thiết kế nhưng còn mở phần triển khai/kiểm thử. TD-09 hoàn thành thiết kế dữ liệu và kiến trúc, còn UI tuần 5. Có thể triển khai sớm khi đủ điều kiện, không chờ cứng lịch tuần.')
    h('8 Hồ sơ bàn giao')
    p('Nguồn: report/weekly/TUAN_4_THIET_KE_KIEN_TRUC_VA_CSDL.md; Chương 3; share-docs/DATABASE_DICTIONARY_WEEK4.md; tasks/week4-schema-evidence.json; report/diagrams. Sổ tiến độ: tasks/theo-doi-cap-nhat-theo-tuan.md. Bằng chứng kiểm thử: tasks/acceptance-report.md.')
    target = R / 'deliverables/Bao_Cao_Tien_Do_Tuan_4_Nha_Tro_826.docx'
    doc.save(target)
    print(target)

if __name__ == '__main__':
    build()
