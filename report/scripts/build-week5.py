"""Build week 5 progress report from the established weekly report layout."""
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
    sec.header.paragraphs[0].text = 'NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ TUẦN 5'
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
    doc.add_paragraph('BÁO CÁO TIẾN ĐỘ TUẦN 5', 'Title')
    p('Thiết kế giao diện Nhà trọ 826 theo đề cương H01')
    table(['Thông tin', 'Nội dung'], [
        ('Sinh viên', 'Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B'),
        ('GVHD', 'PGS.TS Nguyễn Văn Núi'),
        ('Lịch kế hoạch', '10–16/12/2026; cập nhật thực tế 11/12/2026'),
        ('Phạm vi', 'Tuần 5 mục 9 và PI 2.3 mục 7 H01'),
    ], [4,12.5])
    h('1 Kết quả thực hiện')
    p('Đã cập nhật prototype HTML tương tác gồm sáu màn hình theo H01, nối tìm phòng, xem chi tiết, gửi yêu cầu và góc nhìn chủ trọ xử lý yêu cầu mẫu. Màu xanh đậm, nền kem sáng và bảng chi phí thống nhất website. HTML là công cụ thiết kế tương đương, không có tệp Figma mới.')
    p('Đã bổ sung trạng thái tải, rỗng, lỗi, quyền, gửi thành công và các trạng thái hợp đồng, hóa đơn đề xuất từ tuần 4. Website thực sửa hộp thoại hủy hóa đơn, nhãn bộ lọc và điều kiện số tiền thu. Frontend build/lint và 13 kiểm tra logic prototype đạt.')
    p('Đã kiểm Chrome qua Playwright với sự đồng ý của người dùng: sáu màn hình ở 360/768/1280px, native validation và bảy nhóm kịch bản đạt. Có ảnh minh chứng mới. Hoàn thành đầu ra thiết kế nội bộ PI 2.3; chưa có nghiệm thu GVHD/người dùng cuối.')
    h('2 Căn cứ và dữ liệu')
    p('Căn cứ H01, Ke-hoach-H01.md, đặc tả 5 UC tuần 3, TK-01..06 tuần 4 và GT-01..14. Phỏng vấn chủ trọ là mô phỏng, không có xác nhận thực địa. Nước 15.000 đồng/phòng/tháng theo người dùng; điện và các dịch vụ khác là số liệu minh họa.')
    p('Prototype không gọi API, không gửi thông tin cá nhân, không giữ chỗ hoặc thu tiền. Dữ liệu yêu cầu chỉ tồn tại trong bộ nhớ trang. Các trạng thái planned, closing và chờ chốt nước có nhãn đề xuất chưa có API.')
    doc.add_page_break()
    h('3 Sáu màn hình và trạng thái')
    table(['Màn hình', 'Đầu ra thiết kế'], [
        ('UI-01 Danh sách', 'Ngân sách, sức chứa, ảnh, giá, tải, rỗng, lỗi và thử lại; dẫn chi tiết đúng phòng.'),
        ('UI-02 Chi tiết', 'Giá, cọc mẫu, sức chứa, điện/nước/dịch vụ có đơn vị; đăng ký hoặc hỏi AI. Không tự khẳng định nội quy chưa xác minh.'),
        ('UI-03 Đăng ký', 'Họ tên, điện thoại, ngày và số người; chặn khách chưa đăng nhập, dữ liệu sai; gửi thành công. Góc nhìn chủ trọ đọc cùng yêu cầu và hẹn xem mẫu.'),
        ('UI-04 Hợp đồng', 'P101 đang thuê; thời hạn, giá, cọc riêng. planned/closing là đề xuất TK-01/04, chưa gọi API.'),
        ('UI-05 Hóa đơn', 'Khoản mục, tổng, đã thu, còn nợ. Thu đủ ẩn QR; chờ phân bổ nước chưa có số quyết toán hoặc QR.'),
        ('UI-06 Chatbot', 'Ngân sách chặt/bao gồm, thẻ phòng, tải, lỗi, không kết quả và tư vấn cơ bản. Lỗi không giữ thẻ cũ.'),
    ], [4,12.5])
    h('4 Kịch bản đối chiếu')
    p('Dưới 2 triệu chỉ có P103 giá 1.900.000; tối đa 2 triệu thêm P201 giá 2.000.000. Mở P201, gửi yêu cầu hợp lệ, xem đúng thông tin trong góc nhìn chủ trọ rồi hẹn xem. Hẹn xem không tự tạo hợp đồng.')
    p('Ví dụ riêng P101: 1.500.000 + 40 × 3.500 + 15.000 + 100.000 + 2 × 20.000 = 1.795.000 đồng. Thu 1.500.000 còn 295.000. Cọc 1.500.000 ghi riêng. QR không tự xác nhận thanh toán.')
    p('Khi đổi khách trong tháng, TK-03 phân bổ tổng nước đúng 15.000/phòng/tháng. Bản thiết kế chỉ minh họa chờ chốt, chưa chứng minh API hiện hành đã xử lý tình huống này.')
    doc.add_page_break()
    h('5 Điều chỉnh website và kiểm chứng')
    p('AdminInvoicesPage dùng modal hủy có lý do thay window.prompt. Chỉ hiện thao tác draft/unpaid và paidAmount=0; trim lý do, chặn gửi lặp, giữ lý do khi API lỗi. Backend kiểm lại trạng thái trong transaction theo tuần 4. Bộ lọc có nhãn truy cập; nút thu chặn số không hữu hạn, không dương hoặc vượt số dư.')
    table(['Kiểm tra', 'Kết quả và giới hạn'], [
        ('Build và lint frontend', 'Đạt TypeScript/Vite và ESLint. Vite cảnh báo thời gian plugin Babel, không phải lỗi build.'),
        ('13 kiểm logic prototype', 'Đạt bằng Node VM/DOM stub: màn hình, ảnh, lọc, trạng thái, chia sẻ yêu cầu, số dư, QR và AI. Không phải kiểm trình duyệt.'),
        ('Trực quan và bàn phím', '18 tổ hợp màn hình/kích thước và 7 nhóm kịch bản đạt. Online public và React fixture đạt; Modal được bổ sung vòng Tab/Shift+Tab, Escape trả focus. Không có lỗi JavaScript.'),
        ('Hosting cập nhật 11/12', 'Đã sửa giá nước qua API quản trị và đọc DATE trên UTC (58afd48). Pricing/chi tiết phòng online trả per_room=15000, ngày 2026-12-11. Backend 54/54 test, build/lint và kiểm ngày ở hai múi giờ đạt.'),
    ], [4,12.5])
    h('6 Công việc tiếp theo')
    p('TD-09 hoàn thành thiết kế và kiểm nội bộ; còn nghiệm thu với GVHD/người dùng cuối. TD-07 còn đo hiệu năng và kiểm sâu tuần 8–9. TD-04: còn kiểm cạnh tranh thu/hủy, lập lại hóa đơn tuần 7–8. TD-02/03/11: triển khai gia hạn, quyết toán, phân bổ nước và giữ chỗ nguyên tử tuần 6–7.')
    p('Tuần 6 tập trung MySQL, dữ liệu phòng, tài khoản và quyền; kiểm luồng dùng API thật. TD-08 đã sửa giá nước hosting; còn SMTP, LLM và phục hồi backup. Không seed/reset CSDL đang dùng.')
    p('Hồ sơ: report/weekly/TUAN_5_THIET_KE_GIAO_DIEN.md, TUAN_5_MOCKUP.html; Chương 3 mục 3.3; tasks/theo-doi-cap-nhat-theo-tuan.md; tasks/acceptance-report.md. Kiểm logic bằng node report/scripts/check-week5-mockup.cjs.')
    doc.add_page_break()
    h('7 Minh chứng giao diện trên trình duyệt')
    p('Ảnh prototype dữ liệu mô phỏng ở 1280px. Đủ sáu màn hình và các bản 360/768px lưu tại report/images/week5-browser; Chương 3 mục 3.3.5 có đủ sáu hình.')
    doc.add_picture(str(R/'images/week5-browser/phong-1280.png'), width=Cm(14))
    p('Danh sách phòng với giá, sức chứa và bộ lọc ngân sách.')
    doc.add_picture(str(R/'images/week5-browser/chat-1280.png'), width=Cm(14))
    p('Trợ lý trong prototype gợi ý phòng theo ngân sách; không phải bằng chứng gọi nhà cung cấp AI thật.')
    out = R/'deliverables/Bao_Cao_Tien_Do_Tuan_5_Nha_Tro_826.docx'
    doc.save(out)
    print(out)

if __name__ == '__main__':
    build()
