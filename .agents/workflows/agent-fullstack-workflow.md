# Workflow: Siêu Agent Fullstack (No-Stitch Edition)

**Lệnh khởi động:** `/agent-fullstack [Mô tả tính năng & Ý tưởng layout]`

Quy trình này dành cho các trường hợp bạn đã có ý tưởng layout cụ thể và muốn Agent **tự tay xây dựng giao diện** chuẩn code 100% thay vì dùng công cụ thiết kế Stitch. Agent sẽ tự động tuân thủ hệ thống thiết kế (Design System) của LearnSphere.

---

## ⚙️ Quy tắc tối thượng

| Quy tắc | Chi tiết |
|---|---|
| **Design System First** | Luôn đọc `index.css` và hướng dẫn "Lucid Curator" để đảm bảo màu sắc (oklch), font (Lexend/Inter) và vibe glassmorphism. |
| **Layout của Người dùng** | Ưu tiên thực hiện đúng cấu trúc layout bạn mô tả, Agent chỉ đóng vai trò tối ưu hóa trải nghiệm (UX). |
| **Không Stitch** | Tuyệt đối không gọi tool `generate_screen_from_text`. Mọi mockup/giao diện đều được code trực tiếp. |
| **Checkpoint** | Dừng lại sau mỗi giai đoạn quan trọng để bạn duyệt "vibe" và cấu trúc code. |

---

## 🌟 GIAI ĐOẠN 0: Phân tích Ý tưởng & Bối cảnh

**Bước 1: Tiếp nhận Layout**
- Agent phân tích ý tưởng layout bạn cung cấp (Vị trí các nút, sidebar, khu vực hiển thị nội dung).

**Bước 2: Đối soát Design System**
- Agent dùng skill `frontend-design` để đọc lại các token thiết kế của dự án (Màu sắc, độ bo góc, hiệu ứng đổ bóng).

---

## CÁC GIAI ĐOẠN THỰC THI

### Giai đoạn 1 — Đặc tả SRS & Luồng nghiệp vụ
Tạo `.docs/specs/[feature_name]_srs.md`. Tập trung vào các trạng thái UI (Loading, Empty, Error) mà layout cần thể hiện.

### Giai đoạn 2 — Kỹ nghệ Giao diện (Agent UI Engineering)
*Thay thế hoàn toàn bước Stitch.*
1. **UI Plan**: Agent liệt kê danh sách các Component cần tạo/chỉnh sửa.
2. **Prototyping**: Code ngay bản Prototype đầu tiên bằng Mock Data, tập trung vào độ thẩm mỹ "Lucid Curator" (Không viền 1px, dùng background layer để phân tách vùng).
3. **✅ CHECKPOINT G2**: Bạn xem giao diện thực tế (qua Browser) để chốt Layout và Vibe.

### Giai đoạn 3 — Hợp đồng API & Kiến trúc
Chốt `api_flow_contract.md`. Xác định dữ liệu nào sẽ đổ vào layout đã dựng ở G2.

### Giai đoạn 4 — Code Backend & Tích hợp
1. **Backend**: Viết DB Migration, CQRS Handler, Controller (ưu tiên .NET 8 chuẩn).
2. **Integration**: Kết nối API vào UI Prototype đã duyệt.

### Giai đoạn 5 — QA & Đánh bóng (Polish)
- Sử dụng `webapp-testing` để test luồng người dùng trên trình duyệt.
- **Micro-animations**: Thêm các hiệu ứng hover, transition mượt mà để tăng cảm giác premium.
- Bàn giao qua `walkthrough.md`.

---

## 🧭 Bảng điều hướng Skill

| Tình huống | Skill khuyên dùng | Link tham chiếu |
|---|---|---|
| Thiết kế & Code FE | `frontend-design`, `ui-page` | [.agents/skills/frontend-design/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/frontend-design/SKILL.md) |
| Viết Backend | `dotnet-backend`, `api-patterns` | [.agents/skills/dotnet-backend/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/dotnet-backend/SKILL.md) |
| Đánh bóng UX | `design-spells`, `ux-feedback` | [.agents/skills/design-spells/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/design-spells/SKILL.md) |

*Workflow version 1.0 — Chế độ "Thuần Code" dành cho nhà phát triển muốn kiểm soát hoàn toàn giao diện.*
