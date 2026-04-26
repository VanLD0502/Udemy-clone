# 🎨 YaYa Project - Style Guide

Tài liệu này ghi chú lại các thông số màu sắc chủ đạo và các quy tắc thiết kế cơ bản của dự án YaYa. Nó giúp giữ sự nhất quán về UI/UX trên toàn bộ ứng dụng.

## 1. Bảng màu (Color Palette)

Dự án sử dụng hệ màu `oklch` được cấu hình thông qua CSS Variables trong `index.css`.

### 🌞 Light Mode
- **Primary:** `oklch(0.208 0.042 265.755)` (Xanh thẫm/tím than) - *Màu nhấn chính, dùng cho CTA, nút bấm quan trọng.*
- **Secondary:** `oklch(0.968 0.007 247.896)` (Xám nhạt pha xanh) - *Dùng cho các thành phần phụ.*
- **Background:** `oklch(1 0 0)` (Trắng) - *Nền tổng thể.*
- **Foreground:** `oklch(0.129 0.042 264.695)` (Đen ánh tím) - *Màu chữ chính.*
- **Muted:** `oklch(0.968 0.007 247.896)` (Xám nhạt) - *Phông nền làm mờ cho các vùng không nổi bật.*
- **Destructive:** `oklch(0.577 0.245 27.325)` (Đỏ) - *Cảnh báo, xóa, lỗi.*

### 🌙 Dark Mode
- **Primary:** `oklch(0.929 0.013 255.508)` (Trắng xám hơi xanh) - *Màu nhấn trên nền tối.*
- **Secondary:** `oklch(0.279 0.041 260.031)` (Tím than nhạt/xám)
- **Background:** `oklch(0.129 0.042 264.695)` (Tím than rất đậm) - *Nền đen/tối chủ đạo.*
- **Foreground:** `oklch(0.984 0.003 247.858)` (Trắng sáng) - *Màu chữ chính trên nền tối.*

## 2. Quy tắc sử dụng Tailwind Classes

Các biến màu trên đã được bind vào hệ thống màu của Tailwind (`@theme inline`), vì vậy **TUYỆT ĐỐI KHÔNG CODE CỨNG MÃ MÀU** (hex/rgb) mà phải sử dụng các class sau:

- **Nền:** `bg-background`, `bg-primary`, `bg-secondary`, `bg-muted`
- **Chữ:** `text-foreground`, `text-primary`, `text-muted-foreground`
- **Viền:** `border-border`, `border-primary`
- **Hiệu ứng Focus:** Thường kết hợp với `ring-ring` hoặc màu indigo làm điểm xuyết.

## 3. UI/UX Elements (Quy chuẩn Component)

- **Bo góc (Border Radius):** Mặc định sử dụng `var(--radius)` (tương đương `0.625rem` / `10px`). Bạn có thể dùng các class `rounded-lg`, `rounded-xl`.
- **Inputs & Selects:** 
  - Đã có sẵn class CSS module: `.modern-input` và `.modern-select`. 
  - Phong cách: Padding lớn, bo góc sâu (`rounded-xl`), có bóng focus nhẹ (`focus:ring-indigo-500/10`).
- **Scrollbar:**
  - Ẩn thanh cuộn: `hide-scroll`
  - Thanh cuộn thiết kế riêng: `custom-scrollbar`

---
**💡 Ghi chú cho quá trình code (AI System Prompt):**
*Mỗi khi bắt đầu xây dựng UI mới hay Refactor UI cũ cho YaYa, hãy mở file này ra xem lại cấu trúc lớp màu để đảm bảo 100% không bị lệch khỏi Design System.*
