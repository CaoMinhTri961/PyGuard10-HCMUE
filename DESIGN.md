---
version: "4.0"
name: "Bảng xanh"
description: "Giao diện PyGuard 10: khung mã là tấm bảng xanh để làm việc, phần giấy trắng để đọc kết quả và gợi ý."
colors:
  board: "#17382F"
  chalk: "#F3F4EC"
  chalk-dim: "#ADC6BA"
  chalk-yellow: "#F7D566"
  ground: "#EFF3F0"
  paper: "#FFFFFF"
  ink: "#14241E"
  ink-secondary: "#4B5D55"
  rule: "#D6DFDA"
  green: "#1A6A4E"
  red: "#B42318"
  amber: "#825000"
typography:
  sans: "IBM Plex Sans 400/500/600 (OFL, self-hosted woff2)"
  mono: "IBM Plex Mono 400/500 (OFL, self-hosted woff2)"
  base: "16px; 17px từ 1500px, 18px từ 1700px, 19px từ 1900px"
  scale: "0.875 / 1 / 1.1875 / 1.5 / 2 rem"
rounded:
  control: "8px"
  surface: "14px"
motion:
  state-change: "150ms cubic-bezier(0.16, 1, 0.3, 1)"
---

# Hệ thống thiết kế PyGuard 10: "Bảng xanh"

Token nằm trong `web/src/design/tokens.css`. Thành phần dùng chung nằm trong `web/src/ui/`.

## 1. Trọng tâm
Học sinh lớp 10 mở trang để làm một việc: **chạy chương trình, hiểu lỗi, tự sửa**. Mọi thứ khác nhường chỗ.

- **Bảng xanh** là nơi làm việc và là vùng đậm duy nhất trên màn hình. Nút Chạy màu phấn vàng là nút duy nhất có màu đó.
- **Giấy trắng** là nơi đọc, luôn theo một thứ tự: kết quả, việc nên làm tiếp, một bước hỗ trợ.
- Đánh giá, kiến trúc, nhật ký và nguồn AI thuộc khu vực giáo viên, không nằm trên màn hình học sinh.

## 2. Hiện đúng lúc
| Thời điểm | Học sinh thấy |
|---|---|
| Chưa chạy | Kết quả mong đợi, lời nhắc đoán trước. Chưa có gợi ý. |
| Đã chạy, còn lỗi | Loại lỗi, dòng lỗi được tô trên bảng, đường đi 5 bước |
| Bước còn khóa | Danh sách điều kiện, mục nào đã xong |
| Có phản ví dụ | Theo dõi biến mở ngay dưới mã, dòng đang chạy được tô |
| Từ 80% | Hoàn thiện và Phản tư mở |
| 100% và có nhật ký | Bài được đánh dấu hoàn thành, nút sang bài kế tiếp |

Gợi ý vừa mở không tự biến mất. Giao diện chỉ tự chuyển bước sau một lần chạy mới.

## 3. Chữ
- IBM Plex Sans cho giao diện, IBM Plex Mono cho mã. Hai kiểu cùng họ, đủ dấu tiếng Việt, phân biệt rõ 0/O và 1/l/I.
- Năm cỡ, ba độ đậm. Chữ chính 16px trở lên; nhãn phụ 14px.
- Cỡ chữ, chiều cao dòng và khoảng đệm của khung mã (`--code-*`) luôn là số nguyên px. Giá trị lẻ làm số dòng lệch khỏi dòng mã.
- Mã tự xuống dòng để không ký tự nào bị che, nhất là dấu hai chấm cuối câu lệnh.

## 4. Màu
- Xanh lá là hành động trên giấy và trạng thái đạt. Đỏ chỉ dùng cho lỗi và test sai. Hổ phách cho trạng thái gần đúng hoặc gợi ý đã cũ.
- Trạng thái luôn có chữ hoặc biểu tượng đi kèm, không chỉ dựa vào màu.
- Tương phản chữ tối thiểu 4,5:1.

## 5. Bố cục và thao tác
- Từ 1024px: hai vùng cạnh nhau, vừa một màn hình, mỗi vùng cuộn riêng. Hẹp hơn: xếp dọc, chạy xong tự cuộn tới kết quả. Không cuộn ngang từ 320px.
- Nút và ô nhập cao tối thiểu 44px trên máy tính bảng và điện thoại.
- `Ctrl + Enter` chạy, `Esc` rời khung mã, phím mũi tên chuyển bước.
- Con trỏ trong khung mã đứng yên, không nhấp nháy. Khi hệ điều hành bật giảm chuyển động, mọi hoạt ảnh tắt hẳn.
- Biểu tượng Lucide, một độ dày nét. Không emoji. Bóng đổ chỉ dùng cho hộp thoại.

## 6. Mở rộng
- Thêm bài tập: thêm một mục vào `web/src/core/exercises.js`; thanh bài, tiến trình và nhật ký tự nhận.
- Thêm trang giáo viên: thêm một mục vào `PAGES` trong `features/teacher/Teacher.tsx` và vào `TEACHER_PAGES` trong `App.tsx`.
- Đổi giao diện: sửa token trước, không viết màu hay cỡ chữ trực tiếp trong thành phần.
