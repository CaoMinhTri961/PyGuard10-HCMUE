---
version: "2.0"
name: "Phiếu thực hành Tin học 10"
description: "Giao diện web học thuật cho hệ thống trợ lý AI sư phạm PyGuard 10 — lấy cảm hứng từ phong cách phiếu biểu mẫu hành chính/học thuật sắc nét (giấy trắng, dải tiêu đề xanh đậm, đường kẻ 1px, con dấu viền mực, số liệu tabular)."
colors:
  masthead: "#16324A"
  primary: "#1E4E79"
  primary-hover: "#153A5B"
  surface: "#FFFFFF"
  ground: "#F2F4F7"
  tint: "#EEF3F8"
  ink: "#172131"
  ink-secondary: "#485365"
  ink-quiet: "#5B6577"
  rule: "#D6DDE7"
  rule-strong: "#A9B5C5"
  stamp-ok: "#166534"
  stamp-warn: "#9A5507"
  stamp-red: "#B42318"
  stamp-grey: "#596273"
typography:
  sans: "Be Vietnam Pro (OFL, self-hosted woff2)"
  figures: "Inter Figures Subset (OFL, tabular-nums)"
  mono: "JetBrains Mono"
rounded:
  chip: "3px"
  card: "4px"
motion:
  state-change: "150ms cubic-bezier(0.16, 1, 0.3, 1)"
  stamp: "220ms cubic-bezier(0.16, 1, 0.3, 1)"
---

# Hệ thống thiết kế PyGuard 10 — "Phiếu thực hành Tin học 10"

## 1. Triết lý thị giác
PyGuard 10 phục vụ đồng thời **hai đối tượng**: học sinh lớp 10 đang tập trung sửa lỗi lập trình Python tại phòng máy THPT, và giáo viên / hội đồng đánh giá khóa luận (HCMUE) kiểm tra kiến trúc sư phạm, hàng rào 3 lớp và số liệu kiểm chuẩn.

Thay vì phong cách chatbot bong bóng trang trí nhiều emoji và bóng đổ dày, giao diện được thiết kế theo tinh thần **phiếu thực hành học thuật chuẩn mực** *(lấy cảm hứng từ hệ thống thiết kế "Phiếu biên nhận một cửa" của Trần Lý Nhật Hào trong VN-Legal-Agentic-RAG)*:
- **Không bóng đổ trang trí (`box-shadow: none`)**: Phân tách không gian bằng đường kẻ `1px` (`#D6DDE7`, `#A9B5C5`), đầu phiếu nền xanh nhạt (`#EEF3F8`) và đường xé nét đứt (`1px dashed`) trước khu vực phản tư.
- **Không emoji trong giao diện điều khiển**: Toàn bộ biểu tượng sử dụng bộ vector SVG mảnh (`prototype/icons.svg`, nét `1.8px`, màu `currentColor`).
- **Con dấu viền mực (`.stamp`)**: Nhãn trạng thái in hoa (`SYNTAX_ERR`, `RUNTIME_ERR`, `LOGIC_ERR`, `REFINEMENT_READY`, `VÙNG BIÊN`, `ĐẠT`, `SAI`, `ĐÃ CHẶN`) chỉ dùng viền `1.5px`, không tô đặc gây rối mắt; màu đỏ `#B42318` chỉ dành cho lỗi, test sai và cảnh báo rào chắn.
- **Chữ số thẳng cột (`.num`)**: Mọi số dòng, tỷ lệ test `4/5`, điểm Rubric `80/100`, tầng tối đa `max_tier_used` và bảng benchmark `70/70` đều dùng chữ số đồng rộng (`tabular-nums`).

## 2. Cấu trúc 3 chế độ xem (Tabs)
1. **Thực hành & Gỡ lỗi (`#thuc-hanh`):** Bàn làm việc 3 phiếu rõ số thứ tự (`01. Đề bài & Kiểm thử`, `02. Trình soạn thảo & Chẩn đoán`, `03. Giàn giáo AI 4 tầng & Phản tư`).
2. **Đánh giá kỹ thuật (`#danh-gia`):** Trình bày trực tiếp số liệu kiểm chuẩn tái lập `70/70` nạp từ `eval/results/metrics.json` (có bản nhúng dự phòng) phục vụ hội đồng thẩm định.
3. **Kiến trúc & Rào chắn (`#kien-truc`):** Trang đọc chuẩn `72ch` minh họa sơ đồ SVG kiến trúc lai, bảng 4 tầng ánh xạ lý thuyết, hàng rào 3 lớp + Canary Token và quy chuẩn thuật ngữ SGK Tin học 10.
