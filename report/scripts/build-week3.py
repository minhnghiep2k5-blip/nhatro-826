"""Build week 3 progress report from the established weekly report layout."""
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
    sec.header.paragraphs[0].text = 'NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ TUẦN 3'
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
    doc.add_paragraph('BÁO CÁO TIẾN ĐỘ TUẦN 3', 'Title')
    p('Phân tích đặc tả Use Case và kiểm chứng sớm hệ thống theo H01')
    table(['Thông tin', 'Nội dung'], [
        ('Sinh viên', 'Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B'),
        ('Giảng viên hướng dẫn', 'PGS.TS Nguyễn Văn Núi'),
        ('Lịch kế hoạch', '26/11–02/12/2026'),
        ('Ngày cập nhật thực tế', '10/12/2026'),
        ('Phạm vi', 'Tuần 3 mục 9; PI 1.3 và kiểm chứng sớm PI 3.1–3.4 mục 7'),
    ], [4.2, 12.3])
    h('1 Kết quả tuần 3')
    p('Đã cập nhật đặc tả năm Use Case chính, nối với 42 yêu cầu chức năng và 12 yêu cầu phi chức năng của tuần 2. Mỗi UC có tiền điều kiện, hậu điều kiện, các bước chính, nhánh thay thế, ngoại lệ và giới hạn triển khai. Bộ 36 ca kiểm tra phân biệt bằng chứng unit test, kiểm giao diện và ca chưa thực hiện.')
    p('Hệ thống được sửa nhánh duyệt yêu cầu khi phòng đã có người thuê, đang bảo trì hoặc bị xóa. Bảy ca kiểm thử mới được bổ sung; toàn bộ 45/45 unit test đạt. Đầu ra đặc tả tuần 3 đã hoàn thành; chưa đồng nghĩa nghiệm thu toàn bộ phần mềm.')
    h('2 Nguồn và quy tắc thống nhất')
    p('Căn cứ H01 trang 2–3, hồ sơ tuần 1–2, PV-MP-01 và mã nguồn/CSDL hiện hành. Phỏng vấn chủ trọ là mô phỏng theo yêu cầu người dùng; dữ liệu khảo sát chưa được xác nhận thực địa. Không tạo chữ ký hay xác nhận giả.')
    p('Nước 15.000 đồng/phòng/tháng theo xác nhận người dùng. Cọc ghi riêng; duyệt yêu cầu không tự lập hợp đồng; giữ chỗ không chứng minh đã thu cọc; quét VietQR không tự xác nhận thanh toán.')
    doc.add_page_break()
    h('3 Nội dung đặc tả năm Use Case')
    table(['Use Case', 'Luồng và ngoại lệ đã mô tả'], [
        ('UC1 Phòng cho thuê', 'Tìm/lọc/xem phòng; tạo/sửa/ảnh/tiện ích; giữ chỗ/bảo trì/ẩn. Chặn occupied trực tiếp, xóa phòng có lịch sử, mã trùng và dữ liệu sai.'),
        ('UC2 Yêu cầu thuê', 'Gửi → hẹn/duyệt/từ chối → bản điền hợp đồng. Khách hủy pending/scheduled của mình. Kiểm lại phòng trước duyệt; chặn trùng, vượt sức chứa và truy cập chéo.'),
        ('UC3 Khách và hợp đồng', 'Lập trực tiếp hoặc từ yêu cầu; đúng một đại diện; khóa phòng và lưu transaction; PDF và quyền xem. Gia hạn/ngày/điện, lịch sử và quyết toán được tách phần chưa hoàn thiện.'),
        ('UC4 Hóa đơn và thu tiền', 'Chỉ số → sinh nháp → phát hành → thu nhiều lần; snapshot giá, nước theo phòng, số dư và PDF/QR. Hủy/lập lại giữ lịch sử; kiểm tranh chấp và quyết toán còn mở.'),
        ('UC5 AI tư vấn', 'Kiểm quyền phiên → truy vấn phòng/giá/tri thức → trả lời/thẻ phòng; hỏi làm rõ, fallback và bảo vệ PII. SSE hiện chia câu trả lời hoàn tất, chưa phải token stream trực tiếp từ LLM.'),
    ], [4, 12.5])
    h('4 Ca kiểm tra và phạm vi bằng chứng')
    p('TC01–06 cho UC1; TC07–13 cho UC2; TC14–20 cho UC3; TC21–28 cho UC4; TC29–35 cho UC5; TC36 cho hiệu năng và khả năng sử dụng. Bảng đầy đủ nằm trong hồ sơ đặc tả tuần 3, có đầu vào/thao tác, kết quả mong đợi và trạng thái từng ca.')
    p('UNIT là test với mock, không chứng minh khóa MySQL khi có truy cập đồng thời. UI tuần này chỉ kiểm trang chủ và danh sách phòng. CHỜ là ca đã được xác định nhưng chưa chạy đầy đủ; không ghi đạt thay cho kết quả thực tế.')
    h('Ví dụ tiền phòng và nước')
    p('1.500.000 tiền phòng + 40 × 3.500 tiền điện + 15.000 tiền nước + 100.000 wifi + 2 × 20.000 tiền rác = 1.795.000 đồng. Thu 1.500.000 còn 295.000. Điện và dịch vụ là giá demo; cọc ghi riêng.')
    doc.add_page_break()
    h('5 Kết quả làm sớm PI 3.1 đến 3.4')
    table(['PI', 'Bằng chứng hiện có', 'Phần cần tiếp tục'], [
        ('3.1 MySQL', 'Đọc MySQL 8.0.25: 24 bảng nghiệp vụ, hai bảng kỹ thuật; 34 FK, 8 CHECK, 20 UNIQUE. Hai migration đã áp dụng. invoices có active_flag cho phép hủy/lập lại.', 'Dựng DB sạch, rollback, cạnh tranh; thiết kế ngày/điện/nước theo tuần 4.'),
        ('3.2 Server và client', 'Backend/frontend build đạt; frontend lint đạt. Trang chủ/danh sách ở 360/768/1280px không tràn ngang, không lỗi JS.', 'Kiểm đủ sáu màn hình, form, bàn phím, luồng xác thực và hosting.'),
        ('3.3 Năm UC', 'Có các module; sửa đọc lại phòng trước approve. Thêm 7 ca; 45/45 unit test thuộc 8 suite đạt.', 'Gia hạn, quyết toán, giá theo kỳ, nước đổi khách và thao tác đồng thời chưa hoàn thiện.'),
        ('3.4 Phi chức năng và AI', 'Kiểm unit test truy cập chéo, PII, bộ lọc phòng và giá nước; lỗi duyệt bị chặn trước ghi/thông báo.', 'Provider thật, bảo mật toàn luồng, p95, private files, rate limit qua proxy và audit.'),
    ], [2.4, 7.3, 6.8])
    h('6 Kiểm thử và giới hạn thực hiện')
    p('Trước sửa, bộ test yêu cầu thuê có 4 ca thất bại do duyệt phòng không hợp lệ hoặc phản hồi trạng thái cũ. Sau sửa, toàn bộ unit test đạt. ESLint hai tệp backend sửa đạt; không tuyên bố lint toàn backend. Build frontend có cảnh báo thời gian plugin, không có lỗi biên dịch.')
    p('Kiểm CSDL chỉ đọc metadata, không reset/seed hoặc chỉnh dữ liệu người dùng. Không chạy E2E có khả năng thay đổi DB đang dùng. Phiên này chưa push/deploy; backend chạy dist cần khởi động lại để dùng bản mới.')
    doc.add_page_break()
    h('7 Công việc nối tiếp và tiêu chí hoàn thành')
    table(['Mã', 'Việc tiếp tục và bằng chứng cần có'], [
        ('TD-01', 'Đặc tả tuần 3 đã cập nhật; còn các ca CHỜ. Chỉ chốt nghiệm thu UC khi ca tương ứng chạy đạt.'),
        ('TD-02', 'Tuần 4 chốt ngày gia hạn, thời điểm hiệu lực, điện bàn giao và quyền đọc lịch sử; triển khai sớm khi đủ thiết kế, kiểm lại tuần 8.'),
        ('TD-03', 'Tuần 4 thiết kế tiền phòng tháng cuối, giá/hợp đồng theo kỳ, quyết toán và nước đổi khách. Không thu hai lần 15.000 đồng cùng phòng/tháng.'),
        ('TD-04', 'DDL đã hỗ trợ cancelled bằng active_flag. Cần E2E hủy/lập lại, chặn hủy có thu tiền và thử hủy/thu đồng thời.'),
        ('TD-06/07/08', 'Kiểm quyền/private file, AI provider, p95, SMTP, HTTPS và backup. Kiểm UI tiếp tuần 5; toàn luồng tuần 8; môi trường triển khai tuần 9.'),
        ('TD-09', 'Tuần 4 đồng bộ ERD/lớp/SOA với đặc tả; tuần 5 đối chiếu sáu màn hình.'),
        ('TD-11', 'Đã chặn duyệt phòng occupied/maintenance/xóa. Tuần 4 thiết kế tính nguyên tử giữ chỗ, chủ sở hữu giữ chỗ, ngày hợp lệ và gửi trùng đồng thời.'),
    ], [3, 13.5])
    h('8 Hồ sơ bàn giao')
    p('Đặc tả: report/weekly/TUAN_3_DAC_TA_USE_CASE.md. Tiến độ liên tuần: tasks/theo-doi-cap-nhat-theo-tuan.md. Bằng chứng: tasks/acceptance-report.md và tasks/week3-ui-check.json. Chương 2, Chương 4 và HANDOFF đã cập nhật cùng nội dung.')
    p('Không cần đợi cứng đến tuần sau nếu một phần đã đủ yêu cầu và thiết kế. Những nhánh còn phụ thuộc phải được ghi lý do, tiêu chí kiểm tra và mốc quay lại; không dùng số lượng test hoặc bản báo cáo để suy ra toàn bộ sản phẩm đã hoàn thành.')
    target = R / 'deliverables/Bao_Cao_Tien_Do_Tuan_3_Nha_Tro_826.docx'
    doc.save(target)
    print(target)

if __name__ == '__main__':
    build()
