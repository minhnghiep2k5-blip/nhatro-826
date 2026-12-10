from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
R=Path(__file__).resolve().parents[1]
F=R.parent/'backend/assets/fonts'
def diagrams():
 font=ImageFont.truetype(str(F/'NotoSans-Regular.ttf'),23);bold=ImageFont.truetype(str(F/'NotoSans-Bold.ttf'),26);small=ImageFont.truetype(str(F/'NotoSans-Regular.ttf'),19)
 im=Image.new('RGB',(1800,1090),'white');d=ImageDraw.Draw(im)
 def txt(box,text,f=font):
  x,y,x2,y2=box;b=d.multiline_textbbox((0,0),text,font=f,spacing=6,align='center');d.multiline_text(((x+x2-b[2])/2,(y+y2-b[3]+b[1])/2-3),text,font=f,fill='#173c32',spacing=6,align='center')
 d.rectangle((15,15,1785,80),fill='#173c32');d.text((35,30),'USE CASE TỔNG QUÁT · NĂM NHÓM NGHIỆP VỤ THEO H01',font=bold,fill='white')
 d.rectangle((430,115,1340,980),fill='#fafcfb',outline='#173c32',width=3)
 txt((440,120,1330,170),'Hệ thống Nhà trọ 826',bold)
 def actor(x,y,label):
  d.ellipse((x-17,y-50,x+17,y-16),outline='#173c32',width=3);d.line((x,y-16,x,y+37),fill='#173c32',width=3);d.line((x-33,y+1,x+33,y+1),fill='#173c32',width=3);d.line((x,y+37,x-28,y+75),fill='#173c32',width=3);d.line((x,y+37,x+28,y+75),fill='#173c32',width=3);txt((x-145,y+80,x+145,y+140),label)
 actor(180,220,'Khách vãng lai\nGuest');actor(180,510,'Khách hàng\nCustomer');actor(180,800,'Khách thuê\nTenant');actor(1580,480,'Chủ trọ / quản trị\nAdmin')
 labels=['UC1 · Quản lý phòng\ncho thuê','UC2 · Quản lý yêu cầu\nthuê phòng','UC3 · Quản lý khách thuê\nvà hợp đồng','UC4 · Quản lý hóa đơn\nvà thanh toán','UC5 · AI Chatbot\ntư vấn thuê phòng']
 ys=[230,390,550,710,870]
 for y,label in zip(ys,labels):
  d.ellipse((640,y-55,1140,y+55),fill='#eff7f2',outline='#24634d',width=3);txt((650,y-50,1130,y+50),label)
  d.line([(1540,480),(1410,480),(1410,y),(1140,y)],fill='#64748b',width=2)
 # Associations and generalization only; sequence between use cases is specified in text.
 d.line([(220,220),(640,230)],fill='#475569',width=2)
 d.line([(220,220),(370,220),(370,870),(640,870)],fill='#475569',width=2)
 d.line([(220,510),(330,510),(330,390),(640,390)],fill='#475569',width=2)
 d.line([(220,800),(300,800),(300,550),(640,550)],fill='#475569',width=2)
 d.line([(220,800),(640,710)],fill='#475569',width=2)
 for bottom,top in [(455,370),(745,660)]:
  d.line((180,bottom,180,top+15),fill='#475569',width=2);d.polygon([(180,top),(171,top+15),(189,top+15)],fill='white',outline='#475569',width=2)
 d.rectangle((1460,825,1745,920),fill='#eff7f2',outline='#24634d',width=2);txt((1460,825,1745,920),'«external system»\nDịch vụ LLM',small)
 d.line([(1140,870),(1460,870)],fill='#475569',width=2)
 d.text((30,1005),'Đường liền: tác nhân tham gia · Tam giác rỗng: kế thừa khả năng sử dụng · Đăng nhập là tiền điều kiện khi cần quyền.',font=small,fill='#334155')
 d.text((30,1040),'Tài khoản, thông báo, dashboard là chức năng hỗ trợ. Tenant không phải role DB riêng. Không dùng include/extend để biểu diễn thứ tự.',font=small,fill='#334155')
 im.save(R/'images/uc_1_tong_quat.png')
 im=Image.new('RGB',(1800,1040),'white');d=ImageDraw.Draw(im)
 d.rectangle((15,15,1785,80),fill='#173c32');d.text((35,30),'PHÂN NHÓM CHỨC NĂNG THEO 5 USE CASE H01',font=bold,fill='white')
 texts=[('UC1 · Phòng cho thuê · FR-10..15','Quản trị thông tin, ảnh, tiện ích, trạng thái\nTìm kiếm / lọc phòng công khai, xem chi tiết'),('UC2 · Yêu cầu thuê · FR-20..25','Gửi, theo dõi, hủy yêu cầu của mình\nHẹn xem, duyệt / từ chối, chuẩn bị hợp đồng'),('UC3 · Khách và hợp đồng · FR-30..36','Hồ sơ khách, người ở, giá, thời hạn, cọc\nLập, xuất PDF, gia hạn, thanh lý và xem của mình'),('UC4 · Hóa đơn và thanh toán · FR-40..48','Đơn giá, chỉ số điện, hóa đơn tháng, số dư\nPhát hành, ghi thu nhiều lần, VietQR, PDF, dashboard'),('UC5 · Tư vấn AI · FR-50..57','Hỏi đáp dựa trên dữ liệu, gợi ý phòng, hỏi làm rõ\nTri thức / nhật ký; bảo vệ dữ liệu cá nhân')]
 for i,(head,body) in enumerate(texts):
  y=110+i*160;d.rounded_rectangle((65,y,1735,y+140),radius=14,fill='#f3f8f5',outline='#74998a',width=2);d.text((95,y+12),head,font=bold,fill='#173c32');d.multiline_text((95,y+55),body,font=font,fill='#334155',spacing=5)
 d.text((65,935),'Sơ đồ phân nhóm hỗ trợ đặc tả, không thay thế sơ đồ Use Case tổng quát hoặc máy trạng thái.',font=small,fill='#334155')
 d.text((65,970),'TD-01..10 theo dõi phần phải cập nhật ở tuần 3–9; không đánh dấu đã triển khai chỉ vì xuất hiện trên sơ đồ.',font=small,fill='#334155')
 im.save(R/'images/uc_2_phan_ra_5_uc.png')

def build():
 doc=Document();sec=doc.sections[0];sec.page_width=Cm(21);sec.page_height=Cm(29.7);sec.top_margin=Cm(2);sec.bottom_margin=Cm(2);sec.left_margin=Cm(2.5);sec.right_margin=Cm(2)
 for style in doc.styles:
  for b in list(style.element.iter(qn('w:pBdr'))):b.getparent().remove(b)
 for name,size in [('Normal',12),('Title',19),('Heading 1',14)]:
  st=doc.styles[name];st.font.name='Times New Roman';st.font.size=Pt(size);st.font.color.rgb=RGBColor(0,0,0)
 doc.styles['Normal'].paragraph_format.space_after=Pt(6);doc.styles['Normal'].paragraph_format.line_spacing=1.1
 sec.header.paragraphs[0].text='NHÀ TRỌ 826 · BÁO CÁO TIẾN ĐỘ TUẦN 2'
 foot=sec.footer.paragraphs[0];foot.alignment=2;foot.add_run('Trang ');fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');foot._p.append(fld)
 def p(t):doc.add_paragraph(t)
 def h(t):doc.add_heading(t,1)
 def table(head,rows,widths):
  t=doc.add_table(rows=1,cols=len(head));t.style='Table Grid'
  for c,s in zip(t.rows[0].cells,head):c.text=s
  t.rows[0]._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
  for row in rows:
   for c,s in zip(t.add_row().cells,row):c.text=s
  for row in t.rows:
   row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
   for i,c in enumerate(row.cells):
    c.width=Cm(widths[i])
    for para in c.paragraphs:
     para.paragraph_format.space_after=Pt(4)
     for run in para.runs:run.font.size=Pt(11)
 doc.add_paragraph('BÁO CÁO TIẾN ĐỘ TUẦN 2','Title');p('Phân tích yêu cầu website và AI Chatbot theo H01')
 table(['Thông tin','Nội dung'],[('Sinh viên','Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B'),('GVHD','PGS.TS Nguyễn Văn Núi'),('Lịch kế hoạch','19–25/11/2026'),('Ngày cập nhật','10/12/2026'),('Phạm vi','PI 1.2, sơ đồ và đặc tả khái quát PI 1.3; tuần 2 mục 9')],[4,12.5])
 h('1 Mục tiêu và kết quả')
 p('Chốt đường cơ sở mô phỏng để bảng yêu cầu, Use Case và hệ thống thống nhất. Hồ sơ có 42 FR với tiêu chí kiểm tra, 12 NFR với phương pháp nghiệm thu, sơ đồ đúng 5 UC và sổ theo dõi công việc phụ thuộc các tuần sau. Đã sửa nhãn giữ chỗ trên web, không thay đổi dữ liệu hoặc trạng thái DB.')
 h('2 Nguồn và phỏng vấn mô phỏng')
 p('PV-MP-01 gồm 14 câu hỏi và câu trả lời do trợ lý AI nhập vai chủ trọ theo yêu cầu người dùng. GT-01..14 chỉ có giá trị làm giả định đồ án, không phải xác nhận của chủ trọ thật. H01 và hồ sơ tuần 1 là căn cứ phạm vi. Excel gồm 15 dòng giả lập và 3 dòng chưa xác minh.')
 table(['Giả định','Quy tắc đã chốt'],[('GT-02/03','Đăng nhập bằng email; reserved là Đã giữ chỗ, chưa xác nhận đã thu cọc.'),('GT-06..10','Thời hạn/cọc theo hợp đồng; nước 15.000 đồng/phòng/tháng; QR không tự gạch nợ.'),('GT-12..14','AI dùng dữ liệu có căn cứ, không hứa giữ phòng/lộ PII; giữ phạm vi 5 UC.')],[3.5,13])
 doc.add_page_break();h('3 Yêu cầu chức năng theo PI 1.2')
 p('Hồ sơ tuần 2 có từng mã FR, mô tả, tác nhân, ưu tiên và tiêu chí chấp nhận. Các tiêu chí là điều cần kiểm tra, không phải tuyên bố đã vượt qua kiểm thử.')
 table(['Nhóm','Số FR','Tiêu chí đại diện'],[('Tài khoản FR-01..06','6','Email hợp lệ; phân quyền quản trị và quyền sở hữu; không lộ khóa cấu hình.'),('UC1 FR-10..15','6','Lọc đồng thời các điều kiện; phòng ẩn không công khai; trạng thái khớp hợp đồng.'),('UC2 FR-20..25','6','Chặn trùng yêu cầu mở; khách chỉ hủy pending/scheduled; duyệt không tự lập hợp đồng.'),('UC3 FR-30..36','7','Tối đa một hợp đồng active/phòng; PDF đúng dữ liệu; giữ lịch sử gia hạn.'),('UC4 FR-40..48','9','Snapshot giá; không tạo nợ trùng; thu nhiều lần không vượt nợ; nước theo phòng.'),('UC5 FR-50..57','8','Dữ liệu phòng/giá hiện hành; đủ tiêu chí tìm; thiếu thông tin hỏi thêm, bảo vệ PII.')],[4,1.5,11])
 h('Ví dụ dùng chung để kiểm tra')
 table(['Khoản','Số tiền đồng'],[('Phòng','1.500.000'),('Điện 40 × 3.500','140.000'),('Nước một phòng/tháng','15.000'),('Wifi 1 phòng; rác 2 người','100.000 + 40.000'),('Tổng tháng','1.795.000'),('Đã thu / còn nợ','1.500.000 / 295.000')],[8,8.5])
 p('Cọc 1.500.000 ghi riêng. Tháng cuối, quyết toán và đổi khách giữa kỳ cần hoàn thiện TD-02..04, chưa coi ví dụ đủ tháng là bằng chứng đã xử lý mọi trường hợp.')
 doc.add_page_break();h('4 Yêu cầu phi chức năng và nghiệm thu')
 table(['Mã','Yêu cầu và cách kiểm tra'],[('NFR-01','Mật khẩu băm, phiên an toàn; kiểm tra đăng xuất và token hết hạn/thu hồi.'),('NFR-02','Phân quyền và ownership; A không xem/sửa tài nguyên của B.'),('NFR-03','Input, tham số truy vấn, CORS, giới hạn tần suất; lỗi có kiểm soát và 429.'),('NFR-04','CCCD/chứng từ riêng tư; không tải được qua static hoặc API thiếu quyền.'),('NFR-05','Khóa AI phía server, công cụ theo quyền; prompt không được làm lộ PII hoặc ghi dữ liệu.'),('NFR-06','AI có căn cứ; bộ 10 câu, mục tiêu ≥8 đúng và không chấp nhận lộ PII/bịa giá.'),('NFR-07','Mục tiêu trang <2s, API <500ms, AI <10s. Tuần 8 đo môi trường/dataset xác định; ghi p95 và provider.'),('NFR-08','Phân trang, ảnh tối ưu, chỉ mục; kiểm tra kết quả trang/giới hạn và dữ liệu tĩnh.'),('NFR-09','360/768/1280px, bàn phím, thông báo lỗi, trạng thái chờ/rỗng.'),('NFR-10','Transaction, ràng buộc và snapshot; thử cạnh tranh, rollback và không đổi phiếu cũ.'),('NFR-11','Tài liệu dựng client/API/DB/AI từ clone sạch, không phụ thuộc đường dẫn riêng trên máy.'),('NFR-12','Hosting ngoài localhost, HTTPS, cấu hình đúng, backup và phục hồi thử.')],[2.7,13.8])
 p('Bộ NFR-01..12 thống nhất với mô tả bài toán và dẫn chiếu đặc tả. Số đo fallback trước đây không thay thế kiểm thử nhà cung cấp LLM. Tuần 9 đo lại trên hosting.')
 doc.add_page_break();h('5 Sơ đồ và phạm vi PI 1.3')
 doc.add_picture(str(R/'images/uc_1_tong_quat.png'),width=Cm(16.5))
 p('Sơ đồ có đúng 5 UC chính của H01. Guest dùng thông tin công khai, Customer gửi yêu cầu, Tenant xem dữ liệu của mình, Admin quản lý, dịch vụ LLM hỗ trợ UC5. Tenant không phải role DB riêng. Đăng nhập là tiền điều kiện, không dùng include/extend để diễn tả thứ tự công việc.')
 p('Mỗi UC đã có đặc tả khái quát gồm tác nhân, đầu vào, tiền điều kiện, luồng chính, hậu điều kiện, nhánh thay thế và ngoại lệ. Bản chi tiết có sẵn được hiệu chỉnh mã NFR và đường dẫn; tuần 3 sẽ rà từng bước và ca kiểm thử, chưa chốt toàn bộ PI 1.3 ở tuần 2.')
 h('Quan hệ giữa các nhóm nghiệp vụ')
 p('UC1 cung cấp phòng cho UC2 và UC5. UC2 có thể chuẩn bị dữ liệu sang UC3, nhưng UC3 cũng được lập trực tiếp. UC3 cung cấp hợp đồng cho UC4. UC5 chỉ tư vấn và dẫn tới form, không thay chủ trọ quyết định thuê hoặc thu tiền.')
 doc.add_page_break();h('6 Nội dung quay lại theo tuần')
 table(['Mã','Nội dung và mốc xử lý'],[('TD-01','Tuần 3 chốt luồng chính/nhánh/lỗi của 5 UC, tuần 8 chạy ca kiểm thử.'),('TD-02','Gia hạn, ngày nối tiếp, điện và lịch sử; thiết kế tuần 4, thực hiện 7, kiểm thử 8.'),('TD-03','Tiền phòng tháng cuối, quyết toán, nước đổi khách; đặc tả 3, thiết kế 4, thực hiện 7, kiểm thử 8.'),('TD-04','Hủy và hóa đơn thay thế khớp ràng buộc; tuần 3–4 và 7–8.'),('TD-05','Dữ liệu phòng/tiện ích khớp nhau; tuần 4, 6 và 8.'),('TD-06','Quyền truy cập, tệp riêng tư, phiên chat và dependency; tuần 6–8, xác nhận hosting 9.'),('TD-07','UI, hiệu năng và độ tin cậy AI; tuần 5, 8 và 9.'),('TD-08','SMTP, provider AI, HTTPS, backup/restore; tuần 7–9.'),('TD-09','ERD/lớp/SOA và sáu mockup theo đường cơ sở mới; tuần 4–5.'),('TD-10','Xác minh khảo sát thực địa khi có chứng từ, rà lại tuần 9–10.')],[2,14.5])
 h('7 Cách tiếp tục và trạng thái hoàn thành')
 p('Đầu mỗi tuần đọc sổ theo dõi, lấy các mục đến hạn từ tuần trước. Kết thúc tuần cập nhật quyết định, tài liệu, mã, kết quả kiểm tra và bàn giao; chỉ đóng mục khi đủ tiêu chí. Mục còn phụ thuộc phải ghi lý do và mốc quay lại.')
 p('Tuần 2 đã có bộ tài liệu phân tích và tiêu chí chấp nhận. Chưa đồng nghĩa nghiệm thu toàn hệ thống hoặc khảo sát thực địa. Nguồn chuẩn là hồ sơ tuần 2, PV-MP-01 và tasks/theo-doi-cap-nhat-theo-tuan.md. Chi tiết PI 1.3 tiếp tục tuần 3, các PI 2.1–2.3 ở tuần 4–5 theo mục 9 H01.')
 doc.save(R/'deliverables/Bao_Cao_Tien_Do_Tuan_2_Nha_Tro_826.docx')
if __name__=='__main__':diagrams();build();print('Week 2 diagrams and progress report generated')
