# Đối chiếu H01 trước bảo vệ — 24/12/2026

Bảng chỉ dẫn minh chứng, không phải biên bản nghiệm thu hoặc xác nhận của GVHD. Tuần 10 được chuẩn bị sớm; lịch H01 14–20/01/2027. Mỗi kết quả giữ ngày và môi trường của lần kiểm, không coi việc tệp tồn tại là chứng minh chức năng đạt.

| PI | Vị trí báo cáo | Minh chứng chính trong repository | Kết luận và giới hạn |
|---|---|---|---|
| 1.1 | Chương 2: khảo sát | report/weekly/TUAN_1_KHAO_SAT_VA_BPMN.md; report/weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md | Có mô phỏng và BPMN; chưa thay thế phỏng vấn thực địa. |
| 1.2 | Chương 2: yêu cầu | report/weekly/TUAN_2_PHAN_TICH_YEU_CAU_VA_USE_CASE.md | Có FR/NFR; kết quả thực thi đối chiếu từng ca, không suy từ đặc tả. |
| 1.3 | Chương 2: Use Case | report/weekly/TUAN_3_DAC_TA_USE_CASE.md; report/images/uc_1_tong_quat.png | Đặc tả năm nhóm UC, hai role DB; khách thuê là quyền gắn hồ sơ. |
| 2.1 | Chương 3: dữ liệu | share-docs/DATABASE.md; share-docs/DATABASE_DICTIONARY_WEEK4.md | Thiết kế tuần 4 là mốc lịch sử; schema đã mở rộng qua migration. Không gọi ERD 24 bảng là toàn bộ schema hiện hành 30 bảng. |
| 2.2 | Chương 3: kiến trúc | backend/docs/BE-ARCHITECTURE.md; frontend/docs/FE-ARCHITECTURE.md | Web, API, MySQL, adapter AI; API tổ chức module, không tuyên bố triển khai microservices độc lập. |
| 2.3 | Chương 3: giao diện | report/weekly/TUAN_5_THIET_KE_GIAO_DIEN.md; report/weekly/TUAN_5_MOCKUP.html | Có mockup và giao diện triển khai; không trình bày mockup HTML là tệp Figma. |
| 3.1 | Chương 4: cài đặt | tasks/week10-regression-db.json; tasks/payment-idempotency-migration.json | Có schema thử riêng và nâng schema hosting; migration mới giữ dữ liệu tài chính cũ. |
| 3.2 | Chương 4: web/API | tasks/hosted-ui-cycle-dec21.json; tasks/week9-phone-user-confirmation.json | Chuỗi UI hosting; điện thoại do người dùng xác nhận, không có đo thiết bị độc lập. |
| 3.3 | Chương 4: nghiệp vụ | tasks/hosted-ui-cycle-consistency.json; tasks/hosted-ui-chat-dec21.json; tasks/payment-idempotency-hosting-browser.json | UC1–4 toàn chuỗi, UC5 kiểm riêng; gửi lại khoản thu cùng mã đã kiểm. Không đại diện mọi nhánh. |
| 3.4 | Chương 4: đánh giá | tasks/week8-live-ai-result.json; tasks/week9-hosting-performance.json; tasks/week9-private-hosting-customer.json | AI 10 câu cố định, đo tải có giới hạn, kiểm quyền; không khẳng định chính xác 100% hay sức tải tối đa. |
| 4.1 | Chương 4: hosting | tasks/week9-supabase-after-deploy.json; tasks/payment-idempotency-backup.json | Vercel/Render/Aiven/Supabase có bằng chứng; phục hồi số dòng không đồng nghĩa dữ liệu lịch sử đủ chi tiết. |
| 4.2 | Chương 4 và hồ sơ nộp | tasks/artifacts-idempotency-20261223.json; report/weekly/KICH_BAN_BAO_VE_8_PHUT.md | Word 66 trang, slide 14; chưa có buổi diễn thuyết 8 phút thực tế hoặc xác nhận nộp của GVHD. |

## Việc thực sự còn mở

1. Sinh viên diễn thuyết có bấm giờ, ghi thời lượng từng đoạn và trả lời câu hỏi bằng hiểu biết của mình.
2. Đối chiếu mẫu trình bày, trích dẫn và yêu cầu nộp với GVHD; chưa có góp ý mới trong hồ sơ.
3. Khảo sát mô phỏng vẫn phải ghi rõ nguồn; chỉ chuyển thành xác nhận thực địa khi có minh chứng thật.
4. 20 hóa đơn seed lịch sử không có dòng gốc: giữ nguyên, không dựng chứng từ; dùng hóa đơn 22 đã đối soát để demo. Không lấy tổng dashboard làm doanh thu thật.
5. Kiểm sâu ngoài phạm vi đã thử (tải tối đa, AI ngoài bộ cố định, khôi phục sang cloud mới) vẫn chưa được nghiệm thu.

Cập nhật 24/12: đã kiểm ứng dụng trên bản phục hồi DB và 31 tệp tham chiếu ở local; xem DIEN_TAP_PHUC_HOI_20261224.md. Đây là bằng chứng bổ sung PI 4.1, không phải phép thử mất toàn bộ cloud.
