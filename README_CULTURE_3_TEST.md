# i-VHXH 3.0 – tích hợp trên CMS 2.0 (nhánh culture-ui-3.0-test)

Cơ sở: main 5d9763280eb955ed9bc6165f1fa51e487b480893. Không ghi dữ liệu thật, không đổi Rules, config.js, CNAME, applications, admins hoặc các trang i-TDHVB/OAuth.

## Triển khai
1. Chạy model, browser thật trên bản config=null, Firestore rules emulator trên nhánh culture-ui-3.0-test. Workflow GitHub hiện chỉ chạy nhánh cms-2.0-test; không sửa workflow khi tài khoản chưa có scope workflow. Chưa hợp nhất main nếu còn lỗi.
2. Kiểm tra backup dữ liệu CMS hiện hành (xuất JSON bản nháp, giữ bản công bố và lịch sử). Xác minh admin/siteAdmin thật và Rules đang chạy phù hợp bản candidate; không cấp quyền mới hay sửa Rules chỉ vì UI. Quyền được bảo vệ bằng CMS hiện có, không phải frontend.
3. Hợp nhất mã nguồn sau nghiệm thu. Mặc định không tự kích hoạt hoặc ghi Firestore: trang cũ vẫn hoạt động. Admin mở Quản trị > Văn hóa số 3.0, chọn Bật trang chủ, tùy chỉnh, Lưu bản nháp, Xem trước, rồi Công bố. Chỉ công bố nội dung đã xác minh. Các ứng dụng gốc và khối trên trang chủ cũ được kế thừa trong Không gian công vụ.
4. Kiểm tra người chưa đăng nhập không đọc bản nháp/không ghi; admin có siteAdmin mới công bố; mở trang khách (không đăng nhập) và điện thoại để xác minh giao diện. Kiểm tra lại đường dẫn i-TDHVB, i-TCVH và các trang tùy biến.
5. Khôi phục ngay nếu cần: bỏ bật 3.0 và công bố hoặc nạp phiên bản CMS trước từ lịch sử; rollback mã nguồn bằng revert commit trên main. Không xóa dữ liệu hoặc sửa Quyền Firebase.

## Nội dung cấu hình
Mở rộng tùy chọn design.culture3 trong schemaVersion 2, không thêm collection. Bản mới đọc được config cũ, bản công bố chứ không phải localStorage là nguồn giao diện chung. Bản nháp chỉ dùng quyền CMS cũ. Tính năng mới: sáu kiểu sáng/tối/kính/gương, màu riêng, font, bo góc, độ trong, độ mờ, ánh phản chiếu, banner và chữ, 11 thôn với ảnh toàn khung và giữ icon/tên, lên/xuống/ẩn hiện khối, liên kết i-TCVH công khai.

Ảnh tải từ máy nén JPEG để phù hợp giới hạn cấu hình CMS hiện có (banner ~55 KB, thôn ~20 KB ảnh nhị phân), hoặc URL HTTPS đã được phép công khai. Không mở Cloud Storage, không thay Rules. Không lưu dữ liệu nhạy cảm hoặc ảnh chưa đồng ý vào cấu hình công bố. Lưu cấu hình có tổng giới hạn 450 KB; dùng URL nếu gần giới hạn.

## Kiểm thử cục bộ
- node tests/culture-model.mjs: kiểm tra cấu hình cũ, ID cố định, ảnh/URL, lọc nháp, rollback, menu/trang cũ.
- Bản cô lập bằng config.js = null: mở /quan-tri/, bật mẫu, sửa tiêu đề/caption, lưu nháp -> trang công khai cũ, công bố thử -> đúng 11 thôn và nội dung, chuyển công vụ -> đủ ứng dụng giả lập; ảnh nền toàn khung từ preset và giữ icon; liên kết i-TCVH; xem trước điện thoại không tràn ngang. Không dùng dữ liệu sản xuất.
- Bộ tests/culture-browser.cjs bao gồm nén/tải ảnh thật (fixture); tests/firestore.rules.cjs phải chạy với emulator, không phải Firebase chính thức. Chạy theo hướng dẫn môi trường tests trong README_CMS_TEST.md và workflow cms-test.yml, bổ sung node tests/culture-model.mjs và node tests/culture-browser.cjs. Việc xác minh Rules trực tiếp cần chủ dự án đăng nhập.

## Quản trị từng ô
- Văn hóa số 3.0 → Giao diện từng thôn / Giao diện từng ô văn hóa & sự kiện. 11 thôn, hai ô sự kiện, ba ô câu chuyện; nội dung hiển thị, ảnh nền, cỡ/màu chữ, font, độ đậm, màu viền/nền, hiệu ứng và hover có thể chỉnh riêng. Mã thôn và tên chính thức trong hồ sơ không đổi.
- Ô không có tùy chọn riêng dùng thiết kế chung. Áp dụng kiểu cho cả nhóm chỉ sao chép kiểu chữ, màu và hiệu ứng, không sao chép nội dung hoặc ảnh. Đặt lại kiểu không xóa nội dung.
- cardOverrides là phần tùy chọn trong cấu hình CMS v2; cấu hình cũ vẫn hợp lệ, khối ẩn không xuất bản override. Không thay đổi quyền hoặc Rules. Giữ giới hạn 450 KB toàn tài liệu; ưu tiên URL HTTPS cho số lượng ảnh lớn.
- Kiểm thử thêm: node tests/culture-cards-browser.cjs trên bản cô lập có config.js null và tests/demo-apps.js làm assets/demo.js.

## Heritage Noir (24/12/2026)
- Thêm layout `noir` (mặc định đã được duyệt) và `classic` (lưới cũ). Cấu hình 3.0 có trước trường layout sẽ được hiển thị bằng bộ màu Noir mà không ghi Firebase. Khi lưu nháp, cấu hình kiểu trước được giữ trong `previousAppearance`; có nút khôi phục. Nội dung banner, ảnh, từng ô, tên/mã thôn, khối hiện/ẩn và các trang/ứng dụng giữ nguyên. Các bản nháp không công bố vẫn riêng tư; bản công bố không chứa previousAppearance.
- 11 thôn: danh mục tìm kiếm không dấu, trạng thái đang chọn, hồ sơ bên cạnh với danh mục và liên kết i-TCVH; trên điện thoại xếp theo chiều dọc. Khi bấm ô trong xem trước CMS sẽ mở công cụ chỉnh trực tiếp. 
- Không thay đổi Firebase Auth, phân quyền, Rules, URL hoặc cấu trúc lưu trữ; chỉ mở rộng map design.culture3. Rollback cấu hình: chọn lưới cũ hoặc khôi phục kiểu trước; rollback mã: revert commit trên main.
- Kiểm thử: node tests/culture-model.mjs, tests/culture-browser.cjs, tests/culture-cards-browser.cjs, tests/culture-noir-browser.cjs trên bản cô lập (config.js null, fixture demoApps). 
