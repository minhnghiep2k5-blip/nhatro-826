# Kế hoạch tuần 7 theo H01

Lịch 24–30/12/2026; thực hiện sớm 11/12/2026. Căn cứ mục 9 H01, PI 3.3, thiết kế TK-01..06 và TD liên tuần. Triển khai từng phần có kiểm chứng, không thay dữ liệu thực bằng seed.

- [x] W7-01 Yêu cầu thuê: migration có kiểm dữ liệu trùng, sở hữu giữ chỗ, transaction room → request; ngày Việt Nam; kiểm gửi/duyệt đồng thời và không ghi dở dang.
- [x] W7-02 Lập hợp đồng: đúng phòng/yêu cầu/người đại diện, không chiếm giữ chỗ của người khác; quyền lịch sử. Kiểm luồng từ customer đến admin.
- [ ] W7-03 Hóa đơn và thu: đối chiếu tiền phòng theo ngày, giá theo kỳ, nước một phòng/tháng; kiểm khóa sinh/phát hành/hủy/thu và giữ snapshot. Những phần phụ thuộc meter_events/quỹ nước/sổ cọc phải ghi rõ mức triển khai, không bật luồng quyết toán khi chưa đủ.
- [x] W7-04 Chatbot cơ bản: kiểm trạng thái phòng mới qua công cụ truy vấn cùng dữ liệu website và cơ chế fallback; tách bằng chứng LLM thật.
- [ ] W7-05 Demo liên tục API/MySQL và UI, báo cáo tuần 7, cập nhật TD/Chương 4/HANDOFF. Migration hosting chỉ triển khai sau kiểm preflight; không seed hosting.

Môi trường kiểm dùng schema mới riêng. Các quyết định về gia hạn planned, bàn giao điện, closing, phân bổ nước cuối tháng và sổ cọc giữ đúng TK; không thay bằng phép tính đơn giản làm sai công nợ. Chỉ đánh dấu hoàn thành phần có test đạt.

Kết quả đợt 1: W7-01/02 đạt các ca phạm vi đã nêu. W7-03 đạt luồng tháng thông thường, chưa đủ quyết toán. W7-04 đạt tool DB, chưa kiểm provider/fallback đợt này. W7-05 đã có báo cáo Markdown và kiểm cục bộ, chưa deploy/xuất Word. Xem TUAN_7_TICH_HOP_NGHIEP_VU.md.

Đợt 2 ngày 12/12: gia hạn planned và kích hoạt bằng chỉ số bàn giao đã có API/UI/migration, 11 E2E kết hợp và 4 nhóm UI mới đạt. TD-02 chưa đóng phần dùng mốc bàn giao tính hóa đơn. W7-03 tiếp tục quỹ nước/closing/sổ cọc; W7-04 provider và W7-05 hosting/Word còn mở.

Đợt 3 ngày 12/12: W7-03 đã có phân bổ nước/điện cuối kỳ, API/UI/migration và hủy/lập lại; còn quyết toán cọc, closing và charge_key. 63 unit, 12 E2E, 5 nhóm UI mới đạt. Không đóng W7-03/05 hoặc toàn bộ tuần 7.

## Hoàn thiện kiểm chatbot cơ bản — 15/12/2026

- Đối chiếu H01 PI 3.3/3.4 và W7-04: đã có provider thật, truy vấn phòng/giá và kiểm dự phòng khi provider lỗi bằng mock. Thêm metadata responseSource (llm, database-local, database-fallback, privacy-guard, insufficient-information), providerAttempted và providerFailed; không lưu exception thô, không backfill lịch sử. Không thay schema hay phản hồi public.
- Ba ca online đạt: chặn PII khách khác; SSE trả các token và done với giá nước đúng; GET phiên chat thuộc user bằng khách vãng lai trả 404. Dữ liệu câu hỏi/phiên mới đều mô phỏng; không sửa phòng/hợp đồng/hóa đơn.
- 71/71 unit, 12 suites; backend build và eslint phần sửa đạt. Bằng chứng tasks/week7-chat-provenance-unit-result.json, tasks/week7-chatbot-acceptance-live.json. Các ca online kiểm bản đang chạy trước sửa metadata; metadata mới cần kiểm lại sau deploy.
- SSE hiện chia câu trả lời sau khi sinh xong, chưa streaming token từ provider. Chưa tuyên bố đạt kiểm prompt injection toàn diện, p95 hoặc trọn bộ 10 câu AI H01. Các mục này kiểm tiếp tuần 8.
- W7-04 đạt phạm vi chatbot cơ bản. W7-03 còn chuyển cọc gia hạn/điều chỉnh kỳ đã chốt; W7-05 còn chốt bộ demo và xuất Word. Không đóng toàn bộ tuần 7.

## Chuyển cọc gia hạn — 15/12/2026

- Bổ sung POST /admin/contracts/:id/deposit-transfers và mục chuyển cọc trong Cọc / Quyết toán. Chỉ từ hợp đồng ended sang bản gia hạn trực tiếp active, cùng phòng, ngày nối tiếp và cùng người đại diện; không tự chuyển lúc kích hoạt.
- Hợp đồng cũ phải đủ hóa đơn/kỳ nước, hết nợ và preview.ready=true. Kiểm expectedVersion, số tiền nguyên dương không vượt số dư nguồn hoặc cọc thỏa thuận còn nhận ở đích.
- Khóa room → hợp đồng nguồn → đích → hóa đơn; hai bút toán deposit_transfer_out/in trong cùng transaction, idempotency trên nguồn và mã liên kết ở đích. Không tạo Payment, không coi là doanh thu hay hoàn tiền thực; sự kiện nguồn liên kết targetEventId, sự kiện đích ghi sourceContractId.
- Preview thêm depositTransferredIn/Out và renewalTarget. depositReceived ở đích gồm cọc chuyển vào; UI ghi rõ Cọc nhận và chuyển vào. Chưa hỗ trợ đảo chuyển cọc; endpoint đảo cọc hiện tại không chấp nhận hai loại sự kiện chuyển. Không thay/xóa bút toán để sửa sai.
- Kiểm DB thử riêng: 15/15 E2E gồm phân quyền, còn nợ, vượt số dư, sai đích, retry đồng thời, đổi payload cùng mã, số dư hai bên và không tạo phiếu thu. 71/71 unit; backend/frontend build và lint phần sửa đạt. UI 360/1280px mở đúng mục, chặn xác nhận thiếu điều kiện, không tràn ngang/pageerror; chưa kiểm click ghi chuyển cọc bằng browser.
- Bằng chứng tasks/week7-transfer-api-result.json, week7-transfer-unit-result.json, week7-transfer-browser-check.json. Không có migration mới; không ghi chuyển cọc trên hosting. Cần backend/frontend mới đồng bộ trước dùng, không rollback backend cũ sau phát sinh transfer vì công thức cũ không hiểu sự kiện chuyển.
- Nhật ký chatbot mới đã kiểm online: responseSource=llm, providerAttempted=true, providerFailed=false, nước đúng; tasks/week7-chat-provenance-hosting.json.
- TD-03 đã bổ sung chuyển cọc trong phạm vi trên; còn điều chỉnh kỳ đã chốt và hồi quy sâu tuần 8. W7-05 còn bộ demo cuối và Word; tuần 7 chưa hoàn tất toàn bộ.

## Hoàn tác chuyển cọc gia hạn — 18/12/2026

- API đảo giao dịch cọc hỗ trợ sự kiện chuyển đi trên hợp đồng nguồn. Tạo đồng thời hai bút toán đảo có liên kết, giữ nguyên lịch sử và không tạo phiếu thu tiền mặt.
- Chỉ quản trị được thao tác; hợp đồng nguồn phải ended, hợp đồng nhận chưa quyết toán và còn đủ số dư. Nếu cọc đã dùng khiến số dư thiếu, phải đối soát và hoàn tác khoản sử dụng trước. Không cho đảo riêng sự kiện chuyển vào.
- Kiểm MySQL trên schema thử độc lập: 15/15 E2E đạt, gồm thiếu quyền, retry đồng thời, mã lặp khác nội dung, đảo hai lần, thiếu số dư sau bù nợ, khôi phục số dư hai bên và chặn nguồn đã quyết toán. Bằng chứng: tasks/week7-transfer-reversal-api-result.json. Tất cả hồ sơ kiểm đều mô phỏng.
- Unit test đạt 71/71 (12 suites), bằng chứng tasks/week7-transfer-reversal-unit-result.json. Backend/frontend build và lint phần sửa đạt. Giao diện lịch sử bổ sung tên bút toán đảo chuyển; dùng thao tác Hoàn tác hiện có. Chưa kiểm thao tác ghi này bằng trình duyệt hoặc trên hosting.
- Không cần migration mới. Backend cũ không hiểu hai loại bút toán đảo mới; cần triển khai đồng bộ, không rollback về bản cũ sau khi đã ghi giao dịch đảo.
- W7-03/TD-03 còn điều chỉnh kỳ đã chốt. Rà mã xác nhận mốc điện của kỳ đã chốt vẫn bị khóa; hướng tiếp theo là chứng từ điều chỉnh có liên kết và số chênh lệch, giữ snapshot hóa đơn cũ, kiểm cả tăng/giảm công nợ và nước tổng 15.000 đồng/phòng/tháng. Đây là thiết kế dự kiến, chưa có API điều chỉnh kỳ.
- W7-05 còn bộ demo cuối và báo cáo Word. Tuần 7 chưa nghiệm thu toàn bộ; trạng thái này cập nhật các ghi chú “chưa hỗ trợ đảo chuyển” trong những đợt trước.
