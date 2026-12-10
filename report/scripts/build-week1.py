from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.shared import Cm, Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT=Path(__file__).resolve().parents[1]

def diagram():
    im=Image.new('RGB',(1920,800),'white');d=ImageDraw.Draw(im)
    fontpath=str(ROOT.parent/'backend/assets/fonts/NotoSans-Regular.ttf')
    font=ImageFont.truetype(fontpath,21);small=ImageFont.truetype(fontpath,18);bold=ImageFont.truetype(str(ROOT.parent/'backend/assets/fonts/NotoSans-Bold.ttf'),23)
    d.rectangle((15,15,1905,75),fill='#163c32')
    d.text((35,30),'BPMN AS-IS · Mô hình khảo sát giả định Nhà trọ 826',font=bold,fill='white')
    d.text((35,90),'Một pool nghiệp vụ cho thuê · Hai lane phân công · Chưa xác minh tại cơ sở',font=font,fill='#334155')
    for box in [(20,140,1900,410),(20,410,1900,720)]:d.rectangle(box,outline='#64748b',width=2)
    d.rectangle((20,140,170,720),fill='#edf3ef',outline='#64748b',width=2)
    d.line((20,410,1900,410),fill='#64748b',width=2)
    d.text((35,255),'Khách thuê',font=font,fill='#163c32');d.text((40,545),'Chủ trọ',font=font,fill='#163c32')
    def textcenter(box,text,f=font):
        x1,y1,x2,y2=box;b=d.multiline_textbbox((0,0),text,font=f,spacing=5,align='center');d.multiline_text(((x1+x2-b[2])/2,(y1+y2-(b[3]-b[1]))/2-3),text,font=f,fill='#172c25',spacing=5,align='center')
    def task(box,text):d.rounded_rectangle(box,radius=14,fill='#f5faf7',outline='#24644d',width=2);textcenter(box,text)
    def arrow(points,label=None):
        d.line(points,fill='#475569',width=3)
        x,y=points[-1];px,py=points[-2]
        if x>px:head=[(x,y),(x-11,y-6),(x-11,y+6)]
        elif x<px:head=[(x,y),(x+11,y-6),(x+11,y+6)]
        elif y>py:head=[(x,y),(x-6,y-11),(x+6,y-11)]
        else:head=[(x,y),(x-6,y+11),(x+6,y+11)]
        d.polygon(head,fill='#475569')
        if label:d.text((points[0][0]+7,points[0][1]+8),label,font=small,fill='#334155')
    d.ellipse((195,250,235,290),outline='#24764c',width=2)
    task((275,225,465,315),'AS01\nHỏi phòng, giá\nvà nhu cầu')
    task((505,500,705,600),'AS02\nĐối chiếu phòng\nTư vấn / hẹn xem')
    d.polygon([(780,230),(820,270),(780,310),(740,270)],fill='#fff8e4',outline='#b4770c',width=2)
    d.line((768,258,792,282),fill='#b4770c',width=3);d.line((792,258,768,282),fill='#b4770c',width=3)
    d.text((680,180),'AS03 Đồng ý thuê?',font=small,fill='#334155')
    d.ellipse((920,250,960,290),outline='#b33737',width=5);d.text((865,300),'Dừng lần liên hệ',font=small,fill='#334155')
    task((840,500,1030,600),'AS04\nThỏa thuận, ký\nGhi cọc riêng')
    task((1080,500,1280,600),'AS05\nGhi điện, tính\nphí theo kỳ')
    task((1330,500,1530,600),'AS06\nLập phiếu\nbáo tiền')
    task((1330,225,1530,315),'AS07\nKiểm tra phiếu\nTrả tiền')
    task((1600,500,1790,600),'AS08\nĐối soát, ghi thu\nvà số còn nợ')
    d.ellipse((1835,530,1875,570),outline='#b33737',width=5)
    arrow([(235,270),(275,270)]);arrow([(465,270),(490,270),(490,550),(505,550)])
    arrow([(705,550),(725,550),(725,270),(740,270)])
    arrow([(820,270),(920,270)],'Không');arrow([(780,310),(780,550),(840,550)],'Có')
    arrow([(1030,550),(1080,550)]);arrow([(1280,550),(1330,550)])
    arrow([(1430,500),(1430,315)]);arrow([(1530,270),(1695,270),(1695,500)])
    arrow([(1790,550),(1835,550)])
    d.text((990,645),'Kỳ thu sau lặp AS05–AS08. Nhánh sai phiếu / trả thiếu được mô tả trong hồ sơ tuần 1.',font=small,fill='#334155')
    d.text((30,750),'Ký hiệu: vòng mảnh = bắt đầu · vòng đậm = kết thúc · hình bo góc = tác vụ · hình thoi X = lựa chọn · mũi tên liền = tuần tự',font=small,fill='#334155')
    im.save(ROOT/'images/bpmn_1_as_is_hien_trang.png')

def report():
    doc=Document()
    for style in doc.styles:
        for border in list(style.element.iter(qn('w:pBdr'))):
            border.getparent().remove(border)
    sec=doc.sections[0];sec.top_margin=Cm(2);sec.bottom_margin=Cm(2);sec.left_margin=Cm(2.5);sec.right_margin=Cm(2)
    sec.page_width=Cm(21);sec.page_height=Cm(29.7)
    normal=doc.styles['Normal'];normal.font.name='Times New Roman';normal.font.size=Pt(12)
    normal.paragraph_format.space_after=Pt(6)
    normal.paragraph_format.line_spacing=1.12
    for name in ['Title','Heading 1','Heading 2']:
        doc.styles[name].font.name='Times New Roman'
        doc.styles[name].font.color.rgb=__import__('docx').shared.RGBColor(0,0,0)
    doc.styles['Title'].font.size=Pt(19)
    doc.styles['Heading 1'].font.size=Pt(14)
    sec.header.paragraphs[0].text='NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ TUẦN 1'
    footer=sec.footer.paragraphs[0];footer.alignment=2;footer.add_run('Trang ')
    field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');footer._p.append(field)
    def p(t):doc.add_paragraph(t)
    def h(t):doc.add_heading(t,1)
    def table(headers,rows,widths=None):
        t=doc.add_table(rows=1,cols=len(headers));t.style='Table Grid'
        for c,v in zip(t.rows[0].cells,headers):c.text=v
        tr=t.rows[0]._tr.get_or_add_trPr();tr.append(OxmlElement('w:tblHeader'))
        for vals in rows:
            cells=t.add_row().cells
            for c,v in zip(cells,vals):c.text=str(v)
        for row in t.rows:
            row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
            for j,c in enumerate(row.cells):
                if widths:c.width=Cm(widths[j])
                for para in c.paragraphs:
                    para.paragraph_format.space_after=Pt(4)
                    for run in para.runs:run.font.size=Pt(11)
    doc.add_paragraph('BÁO CÁO TIẾN ĐỘ TUẦN 1','Title')
    p('Khảo sát quy trình cho thuê và chuẩn bị hồ sơ nghiệp vụ Nhà trọ 826')
    table(['Thông tin','Nội dung'],[
      ('Sinh viên','Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B'),
      ('Giảng viên hướng dẫn','PGS.TS Nguyễn Văn Núi'),
      ('Thời gian kế hoạch','12–18/11/2026'),('Ngày cập nhật hồ sơ','10/12/2026'),
      ('Căn cứ','Mục 7 PI 1.1; Mục 9 dòng 1 của H01')],[4,12.5])
    h('1 Mục tiêu và kết quả')
    p('Tuần 1 chuẩn bị biểu mẫu thông tin phòng, hợp đồng, phiếu báo tiền và sơ đồ BPMN kèm mô tả quy trình. Hồ sơ đã được đối chiếu với website và quy tắc nước 15.000 đồng/phòng/tháng. Chưa có đủ minh chứng để kết luận đã hoàn thành khảo sát thực địa.')
    h('2 Nguồn sử dụng')
    table(['Nguồn','Phạm vi sử dụng'],[
      ('H01 trang 2–4','Xác định PI 1.1, 5 UC và kết quả dự kiến tuần 1.'),
      ('Kế hoạch bổ sung','Chuẩn bị phiếu làm việc, thu thập mẫu và đối chiếu quy trình.'),
      ('Excel 18 dòng','15 dòng giả lập, 3 dòng chưa xác minh; dùng để đặt câu hỏi và tạo tình huống.'),
      ('Xác nhận của người dùng','Nước 15.000 đồng cho cả phòng mỗi tháng.'),
      ('Seed và mẫu MP','Dữ liệu diễn tập, không phải chứng từ thực tế đã phát sinh.')],[4,12.5])
    doc.add_page_break();h('3 Biểu mẫu và ví dụ đối chiếu')
    p('Biểu mẫu đầy đủ nằm trong report/weekly/TUAN_1_KHAO_SAT_VA_BPMN.md. Các trường chưa xác minh được để trống hoặc ghi rõ giả định, không tự điền chữ ký hay xác nhận chủ trọ.')
    table(['Biểu mẫu','Trường cần thu thập'],[
      ('Phiếu phòng','Mã, tầng, diện tích, sức chứa, giá thuê, cọc, trạng thái tại thời điểm ghi nhận, tiện ích và ảnh.'),
      ('Hợp đồng','Phòng, khách đại diện, người ở cùng, thời hạn, giá thuê, cọc, dịch vụ, điện đầu kỳ, điều khoản.'),
      ('Phiếu báo tiền','Kỳ, hợp đồng, điện cũ/mới, nước theo phòng, dịch vụ, tổng, đã thu và còn nợ.'),
      ('Yêu cầu thuê','Phòng quan tâm, liên hệ, số người, ngày dự kiến, lịch xem, quyết định của chủ trọ.'),
      ('KS-BB-01','Ngày làm việc, vai trò người cung cấp, tài liệu tiếp nhận, nội dung xác nhận và câu hỏi còn mở.')],[4,12.5])
    h('Ví dụ P101 trong kỳ 10/2026')
    p('Mẫu MP-HĐ-01 có 2 người ở, tiền thuê và cọc đều 1.500.000 đồng. Điện đầu kỳ 120 kWh, cuối kỳ 160 kWh. Phiếu MP-T10-01 ghi cọc riêng, không cộng vào tổng tháng.')
    table(['Khoản','Cách tính','Số tiền đồng'],[
      ('Phòng','1 tháng','1.500.000'),('Điện','(160 − 120) × 3.500','140.000'),
      ('Nước','1 phòng × 15.000','15.000'),('Wifi','1 phòng × 100.000','100.000'),
      ('Vệ sinh','2 người × 20.000','40.000'),('Tổng','Cộng các khoản','1.795.000'),
      ('Đã thu','Lần thu minh họa','1.500.000'),('Còn nợ','Tổng − đã thu','295.000')],[4,7,5.5])
    doc.add_page_break();h('4 Sơ đồ và mô tả quy trình hiện trạng')
    p('AS-IS là mô hình giả định từ bài toán quản lý thủ công của H01. Một pool nghiệp vụ có hai lane khách thuê và chủ trọ; luồng tuần tự dùng nét liền. AI không tham gia quy trình hiện trạng.')
    doc.add_picture(str(ROOT/'images/bpmn_1_as_is_hien_trang.png'),width=Cm(16.5))
    table(['Bước','Tác nhân và đầu ra'],[
      ('AS01','Khách tìm thông tin, hỏi phòng, giá và điều kiện thuê.'),
      ('AS02','Chủ trọ đối chiếu phòng và tư vấn/hẹn xem.'),
      ('AS03','Khách quyết định. Không đồng ý thì kết thúc lần liên hệ; đồng ý thì sang ký.'),
      ('AS04','Hai bên thỏa thuận, lập hợp đồng, ghi cọc và bàn giao.'),
      ('AS05','Chủ trọ ghi điện, tính phòng, nước cố định và dịch vụ theo kỳ.'),
      ('AS06','Chủ trọ lập phiếu báo tiền, tổng và hạn thu.'),
      ('AS07','Khách kiểm tra phiếu, thanh toán hoặc yêu cầu đối chiếu.'),
      ('AS08','Chủ trọ kiểm tra tiền thực nhận, ghi thu và số còn nợ. Kỳ sau lặp AS05–AS08.')],[2,14.5])
    p('Phương án TO-BE bổ sung website và chatbot được giữ riêng trong hồ sơ tuần 1 để chuẩn bị tuần 2. Lưu đồ Mermaid chỉ hỗ trợ đọc quy trình, không thay thế sơ đồ BPMN.')
    doc.add_page_break();h('5 Ngoại lệ và đối chiếu hệ thống')
    table(['Tình huống','Cách xử lý cần thống nhất'],[
      ('Phòng vừa hết','Kiểm tra lại trước khi ký; không coi câu tư vấn là giữ chỗ.'),
      ('Chỉ số điện giảm','Dừng tính tiền và kiểm tra dữ liệu; không tạo tiền điện âm.'),
      ('Sai phiếu báo tiền','Đối chiếu chỉ số, đơn giá, dịch vụ trước phát hành.'),
      ('Trả thiếu/nhiều đợt','Ghi từng lần thực nhận, giữ số dư còn nợ.'),
      ('Chưa đối soát chuyển khoản','Chưa ghi đã thanh toán chỉ vì khách quét QR.'),
      ('Thiếu dữ liệu nội quy','Không khẳng định; hỏi thêm hoặc hướng dẫn liên hệ chủ trọ.')],[5,11.5])
    h('Quyết định chỉnh sửa trong tuần 1')
    p('Giữ nước 15.000 đồng/phòng/tháng ở mẫu, hóa đơn, bảng giá và chatbot. Mã nguồn hóa đơn tháng đã dùng lượng nước bằng 1; giữ cọc riêng và hỗ trợ ghi nhận thanh toán nhiều lần.')
    p('Bỏ khẳng định cứng về thời hạn tối thiểu 6 tháng, cọc luôn bằng một tháng, khóa vân tay, giờ yên lặng và cấm thú cưng khỏi mẫu chung khi chưa có xác nhận. Hệ thống đã có trường nhập thời hạn, cọc và điều khoản nên chưa cần thêm chức năng cho thay đổi này.')
    p('Không suy tiện ích từ tên phòng, không thay dữ liệu đang chạy bằng giả định khảo sát. Nước tháng lẻ hoặc đổi khách giữa kỳ cần quy tắc bổ sung. Không tự chuyển sang tính theo người hoặc m³.')
    h('Liên hệ với 5 Use Case của H01')
    p('Phiếu phòng → UC1; phiếu yêu cầu → UC2; hợp đồng/hồ sơ khách → UC3; phiếu báo và ghi thu → UC4; câu hỏi và nội quy được phép công khai → UC5. Bảng FR/NFR, sơ đồ UC và đặc tả sẽ hoàn thiện ở tuần 2–3.')
    doc.add_page_break();h('6 Tiến độ và điều kiện hoàn thành')
    table(['Hạng mục','Trạng thái'],[
      ('Đối chiếu H01 và kế hoạch','Đã thực hiện trên bản nguồn.'),
      ('Form mẫu nghiệp vụ','Đã chuẩn bị, phân biệt mẫu mô phỏng và tài liệu gốc.'),
      ('BPMN và mô tả AS01–AS08','Đã chỉnh quy ước nét nối và bổ sung ngoại lệ.'),
      ('Đối chiếu tiền nước/phiếu mẫu','Đã thống nhất 15.000 đồng/phòng/tháng.'),
      ('Biên bản khảo sát có xác nhận','Chưa có. KS-BB-01 là mẫu cần hoàn thiện.'),
      ('Hợp đồng, hóa đơn, bảng phòng gốc','Chưa có bản đã ẩn danh và xác minh.'),
      ('Nghiệm thu khảo sát thực địa','Chưa đủ bằng chứng; không ghi hoàn thành 100%.')],[7,9.5])
    h('7 Nội dung cần xác nhận với chủ trọ')
    p('Số phòng và tiện ích thực tế; thời điểm giữ chỗ; giá thuê/cọc/thời hạn; ngày chốt điện và hạn thu; dịch vụ theo phòng/người/xe; nước tháng đầu/cuối hoặc đổi khách; cách đối soát chuyển khoản; nội quy AI được công khai. Ghi ngày xác nhận, nguồn và quyền sử dụng ảnh/biểu mẫu.')
    h('8 Công việc chuyển tiếp tuần 2')
    p('Chuyển từng kết quả khảo sát thành yêu cầu có mã, tác nhân và tiêu chí kiểm tra. Xây dựng bảng chức năng website/chatbot, bảng phi chức năng về bảo mật, hiệu năng, dễ sử dụng và sơ đồ 5 UC. Mọi điều còn chờ xác nhận được giữ trong danh sách câu hỏi mở.')
    p('Tài liệu chính: report/weekly/TUAN_1_KHAO_SAT_VA_BPMN.md; report/chapters/CHUONG_2_KHAO_SAT_VA_PHAN_TICH.md; report/DOI_CHIEU_H01_VA_KHAO_SAT.md. Báo cáo này phản ánh đợt hoàn thiện hồ sơ ngày 10/12/2026, không xác nhận đã khảo sát thực địa vào tháng 11.')
    doc.save(ROOT/'deliverables/Bao_Cao_Tien_Do_Tuan_1_Nha_Tro_826.docx')

if __name__=='__main__':
    diagram();report();print('Updated week 1 diagram and progress report')
