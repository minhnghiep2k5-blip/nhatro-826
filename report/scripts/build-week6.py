"""Build week 6 progress report from the established weekly report layout."""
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
    sec.header.paragraphs[0].text = 'NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ TUẦN 6'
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
    doc.add_paragraph('BÁO CÁO TIẾN ĐỘ TUẦN 6', 'Title')
    p('Cơ sở dữ liệu và chức năng cơ bản Nhà trọ 826 theo H01')
    table(['Thông tin', 'Nội dung'], [
        ('Sinh viên', 'Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B'),
        ('GVHD', 'PGS.TS Nguyễn Văn Núi'),
        ('Lịch H01', '17–23/12/2026; thực hiện sớm ngày 11/12/2026'),
        ('Phạm vi', 'Tuần 6 mục 9; PI 3.1–3.4 mục 7 trong phạm vi đủ căn cứ'),
    ], [4,12.5])
    h('1 Kết quả thực hiện')
    p('Đã dựng MySQL từ schema rỗng, kiểm tài khoản, phòng và khách thuê bằng API thật; bổ sung thao tác sửa hồ sơ khách thuê trên React. Đã sửa lỗi token cũ còn dùng được sau khi khóa tài khoản và liên kết hồ sơ tới tài khoản không phù hợp. Kiểm nội bộ đạt; chưa có nghiệm thu GVHD hoặc xác nhận khảo sát thực địa.')
    table(['Mục H01', 'Bằng chứng và phạm vi'], [
        ('PI 3.1', '24 bảng nghiệp vụ, 2 bảng kỹ thuật; 34 khóa ngoại, 8 CHECK. Migration/seed trên schema mới đạt.'),
        ('PI 3.2', 'React nối NestJS/MySQL; thêm/sửa/tải lại, kiểm mobile và quyền admin/customer.'),
        ('PI 3.3', 'Phần phòng và hồ sơ khách thuê đã kiểm. Chưa kết luận đủ năm UC; hợp đồng, quyết toán và AI kiểm tiếp tuần 7–8.'),
        ('PI 3.4', 'Có kết quả kiểm quyền/ảnh riêng. Hiệu năng, chất lượng LLM và đánh giá an toàn toàn hệ thống còn mở.'),
    ], [3,13.5])
    h('2 Dữ liệu và căn cứ')
    p('Bám H01, Ke-hoach-H01.md, đặc tả tuần 3, TK-01..06 và GT-01..14. Nước 15.000 đồng/phòng/tháng do người dùng chốt. Hồ sơ, ảnh, phỏng vấn chủ trọ, giá điện/dịch vụ và các hợp đồng thử đều là mô phỏng, không trình bày như xác nhận thực địa.')
    doc.add_page_break()
    h('3 CSDL và seed thử nghiệm')
    p('Schema kiểm thử nhatro826_w6_ được tạo riêng trên MySQL cục bộ. Không reset, seed hoặc xóa CSDL nhatro_826 đang dùng và hosting. Sau kiểm API/giao diện có thêm bản ghi W6UI/MO-PHONG; số liệu dưới đây là ngay sau seed.')
    table(['Nhóm', 'Số lượng sau seed'], [
        ('Phòng và tiện ích', '10 phòng, 30 liên kết tiện ích'),
        ('Tài khoản và khách thuê', '21 tài khoản gồm 1 admin và 20 customer; 20 hồ sơ'),
        ('Hợp đồng', '20 hợp đồng, 5 active; lịch sử tách giai đoạn 2024/2025'),
        ('Hóa đơn và lần thu', '20 hóa đơn, 100 khoản mục, 8 lần thu; tổng tiền khớp'),
        ('Kho kiến thức', '15 mục, ghi rõ thông tin chưa xác minh'),
    ], [5,11.5])
    p('Seed demo sử dụng transaction và yêu cầu ALLOW_DEMO_SEED=true; từ chối production hoặc DB đã có dữ liệu nghiệp vụ. Đã kiểm chạy lại bị từ chối và giữ nguyên số phòng. Sửa câu lệnh dịch vụ theo đúng schema. Chưa kiểm mọi tình huống lỗi giữa transaction.')
    p('Năm hợp đồng active từ 01/08/2026 đến 01/03/2027; hóa đơn bốn kỳ 08–11/2026. Điện nối tiếp 40 kWh/kỳ; không có lần thu sau ngày báo cáo. Ví dụ P101: 1.500.000 + 140.000 điện + 15.000 nước + 100.000 Wifi + 40.000 vệ sinh = 1.795.000 đồng. Cọc giữ riêng.')
    h('4 Điều chỉnh chức năng')
    p('JWT kiểm tài khoản hiện tại trong DB ở mỗi request, từ chối tài khoản khóa và lấy vai trò hiện tại. isTenant theo hồ sơ liên kết active, thống nhất TenantGuard; từng hợp đồng/hóa đơn vẫn kiểm quyền riêng.')
    p('Liên kết khách thuê chỉ nhận customer hoạt động. Tài khoản thiếu trả 404; admin hoặc khóa trả 400; liên kết trùng trả 409. React có nút Sửa hồ sơ, điền dữ liệu hiện tại và lưu PATCH; email tùy chọn có thể xóa bằng null. Ảnh giấy tờ không lộ đường dẫn lưu trữ trong DTO; đọc ảnh yêu cầu quyền admin.')
    doc.add_page_break()
    h('5 Kiểm chứng và giới hạn')
    table(['Phép kiểm', 'Kết quả'], [
        ('Migration và seed', 'Đạt trên schema mới; metadata 34 FK, 8 CHECK; chặn seed lặp đạt.'),
        ('API với MySQL', '13/13 E2E đạt: quyền, CRUD, hồ sơ chính chủ, ảnh riêng, refresh/logout, khóa token.'),
        ('Hồi quy backend', '54/54 unit test trong 9 suite đạt.'),
        ('Build và lint', 'Backend/frontend build và lint phần sửa đạt.'),
        ('Chrome với API thật', '8 nhóm kiểm đạt; không pageerror. Có ảnh desktop và mobile.'),
    ], [5,11.5])
    p('Trình duyệt kiểm đăng nhập admin, thêm/sửa phòng và tải lại, giá công khai, ẩn phòng, thêm/sửa khách và tải lại, khóa/mở tài khoản và tải lại, biểu mẫu/danh sách ở 360px, customer bị chặn khỏi quản trị. Có kiểm refresh sau tải lại trang; không dùng mock API.')
    p('Ảnh giấy tờ dùng ảnh màu tổng hợp; E2E chứng minh anonymous/customer không đọc endpoint admin và đường dẫn ảnh thực không được phục vụ qua /uploads. Đây là kiểm cục bộ, không thay thế kiểm cấu hình lưu trữ hosting hoặc audit toàn hệ thống.')
    h('6 Nội dung chuyển tiếp tuần 7')
    p('TD-05 hoàn thành bộ demo mới; tiện ích của DB cũ/hosting và nguồn phòng R98620 còn chờ xác minh. TD-06 đã kiểm tài khoản/phòng/khách/ảnh, còn quyền phiên chat, dependency audit và lưu trữ hosting.')
    p('TD-02/03/04/11 tiếp tục gia hạn, ngày và chỉ số điện, tháng đầu/cuối, quyết toán/cọc, phân bổ tổng nước đúng 15.000/phòng khi đổi khách, hủy/lập lại và duyệt/giữ chỗ dưới cạnh tranh. TD-07 còn đo p95; TD-08 còn SMTP, nhà cung cấp LLM và phục hồi backup. Chưa coi TK-01..06 đã triển khai đầy đủ.')
    p('Bằng chứng: tasks/week6-db-evidence.json, week6-api-test-result.json, week6-browser-check.json. Nguồn chi tiết và hướng dẫn tái chạy: report/weekly/TUAN_6_CSDL_VA_CHUC_NANG_CO_BAN.md. Bản ghi mô phỏng mới chưa được seed lên hosting.')
    doc.add_page_break()
    h('7 Minh chứng giao diện nối API thật')
    p('Môi trường cục bộ riêng, dữ liệu mô phỏng. Mã W6UI là phòng tạo trong kiểm thử; giá 1.850.000 đồng vẫn đúng sau tải lại trang.')
    doc.add_picture(str(R/'images/week6-browser/rooms-1280.png'), width=Cm(13))
    p('Quản lý phòng với dữ liệu đọc lại từ MySQL.')
    doc.add_picture(str(R/'images/week6-browser/tenants-1280.png'), width=Cm(13))
    p('Hồ sơ khách đã sửa tên. Ảnh mobile lưu cùng thư mục minh chứng tuần 6.')
    out = R/'deliverables/Bao_Cao_Tien_Do_Tuan_6_Nha_Tro_826.docx'
    doc.save(out)
    print(out)

if __name__ == '__main__':
    build()
