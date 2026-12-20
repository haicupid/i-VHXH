# i-VHXH 2.0 CMS – BẢN THỬ NGHIỆM (20/12/2026)

Mã nguồn gốc: haicupid/i-VHXH, nhánh main, commit 25fc7dd (Add i-TDHVB User Guide V1.0). Đây là gói thử nghiệm độc lập; **chưa cập nhật GitHub Pages, chưa cập nhật Firebase, chưa cấp quyền hoặc ghi dữ liệu thật**.

## Hai thư mục
- `PREVIEW_LOCAL`: Firebase đã được thay bằng `null`, chỉ dùng LocalStorage trên localhost, với 2 thẻ mẫu i-PAGD và i-TCVH. Dữ liệu thử không gửi tới Firebase. Mở bằng HTTP server cục bộ (không mở file HTML trực tiếp).
- `SOURCE_UPGRADE`: bản nâng cấp dựa trên mã nguồn thật, giữ nguyên `config.js`, `CNAME`, toàn bộ `i-tdhvb/` và các ảnh cũ. Không đưa lên nhánh đang phục vụ website trước khi rà soát quyền Firebase và kiểm tra giao diện.

## Chạy thử bản LOCAL
Nếu có Python: mở terminal tại `PREVIEW_LOCAL`, chạy `python -m http.server 8080`, mở `http://localhost:8080/quan-tri/`. Bản xem trước tự mở quyền CMS **chỉ khi cấu hình Firebase là null và đang ở localhost**. Hãy thử chỉnh giao diện, tạo trang, menu, lưu nháp và công bố, sau đó mở trang chủ tại cùng địa chỉ localhost. Có thể xóa dữ liệu trình duyệt trên localhost để thử lại.

## Chức năng của bản thử
- Chỉnh tên website, nhận diện, logo, favicon, mô tả, ảnh banner; lựa chọn các bộ màu có sẵn, font, độ rộng, số cột, kích thước và bo góc thẻ.
- Trang chủ, ứng dụng, hướng dẫn, giới thiệu và trang nội dung mới; thêm khối văn bản, banner, hình ảnh, nút liên kết, thông báo, danh mục ứng dụng/hướng dẫn; đổi vị trí bằng kéo thả hoặc nút lên/xuống.
- Menu chính, menu con một cấp, liên kết trang nội bộ hoặc HTTPS; Quản trị được giữ cố định.
- Kho ảnh dùng URL HTTPS hoặc ảnh sẵn có; chưa có upload tệp nhị phân trực tiếp. Các liên kết không được dùng HTML/JavaScript/CSS tùy ý.
- Footer, lưu nháp, xem trước theo kích thước, công bố, xuất/nhập JSON, lịch sử tối đa 30 bản gần nhất hiển thị, nạp phiên bản cũ vào nháp để khôi phục.
- URL trang tùy biến có dạng `trang/?id=ten-trang`, phù hợp với cấu trúc GitHub Pages tĩnh.
- Danh mục ứng dụng sử dụng chức năng hiện có; không chuyển đổi hoặc ghi đè collection `applications`.

## Điều kiện trước khi triển khai thật
1. Sao lưu nhánh `main`, dữ liệu danh mục ứng dụng, Rules hiện hành và kiểm tra quyền của chính chủ. Tạo nhánh kiểm thử, không ghi đè ngay nhánh đang xuất bản.
2. Đăng nhập Firebase Console vào dự án i-vhxh; xác định đúng UID tài khoản Google đang sử dụng trang quản trị. Trong document `admins/{UID}` hiện hữu, `active` phải là Boolean `true`; chỉ chủ quản trị được thêm trường Boolean `siteAdmin: true`. Chưa xác định UID thật hoặc trao quyền cho tài khoản khác. Không cho phép người dùng tự sửa `admins`.
3. Đọc và đối chiếu Rules đang hoạt động. `SOURCE_UPGRADE/deployment/firestore-cms-additions.rules` là đoạn bổ sung, **không phải Rules hoàn chỉnh**; không dán đè Rules cũ. Phải loại bỏ/khắc phục mọi match rộng có thể cấp quyền ghi trái phép. Test Rules với người không đăng nhập, người đăng nhập nhưng không có siteAdmin, và siteAdmin hợp lệ trước khi triển khai. Không cấp quyền ghi công khai. Tài liệu chính thức: https://firebase.google.com/docs/firestore/security/rules-conditions
4. Sau khi xác minh bên Firebase và giao diện test, đưa mã nguồn thử nghiệm lên nhánh mới. Khi được duyệt mới hợp nhất lên nhánh cấp website. Việc khởi tạo cấu hình CMS sẽ diễn ra khi quản trị bấm lưu nháp hoặc công bố, không tự sửa catalog.
5. Kiểm tra đường dẫn i-TDHVB, quyền riêng tư, điều khoản và hướng dẫn không thay đổi. V1 tiếp tục làm fallback khi chưa công bố cấu hình CMS.

## Kiểm thử đã thực hiện
- Kiểm tra cú pháp toàn bộ JS; mô hình cấu hình mặc định, menu/trang, lưu nháp, công bố demo, phiên bản lịch sử, bảo vệ nội dung nháp và mục ẩn, phát hiện bản ghi sửa đồng thời, từ chối liên kết không hợp lệ, không thay đổi catalog mẫu.
- Kiểm tra cấu trúc HTML/ID điều khiển quản trị và nguồn CSS các trang.
- So sánh byte/tệp: `i-tdhvb/`, `CNAME`, `config.js` (SOURCE_UPGRADE) giữ nguyên.
- Chưa kiểm thử UI trình duyệt thực tế: môi trường thiếu Chromium cục bộ và trình duyệt cloud không truy cập localhost. Chưa kiểm thử Rules với Firebase thật/Emulator; chưa kiểm tra quyền ghi GitHub. Đây là bản TEST, không phải bản sản xuất hoàn tất.

Tài khoản quản trị chỉ quản lý nội dung/giao diện không đồng nghĩa quyền truy cập Firebase Console hoặc dữ liệu nghiệp vụ trong các ứng dụng riêng.
