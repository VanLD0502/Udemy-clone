# Workflow: Siêu Agent Fullstack Toàn diện (LearnSphere Standard)

**Lệnh khởi động:** `/stitch-fullstack [Mô tả bối cảnh / Yêu cầu tính năng]`

Quy trình này mô phỏng sự phối hợp giữa nhiều chuyên gia AI (Product, UX, Tech) với **các kịch bản bắt đầu linh hoạt** để xây dựng hoặc hoàn thiện tính năng cho LearnSphere.

---

## ⚙️ Quy tắc tối thượng

| Quy tắc | Chi tiết |
|---|---|
| **Đa góc nhìn (Multi-Agent)** | Tự giả lập góc nhìn Product (Nghiệp vụ), UX (Giao diện) và Tech (Hệ thống) trước khi Code. |
| **Bắt đầu linh hoạt** | Đánh giá thực trạng dự án để chọn Kịch bản (Scenario) thay vì luôn code từ đầu. |
| **Ngôn ngữ** | Toàn bộ plan, comment, thảo luận và tài liệu đặc tả → Tiếng Việt. |
| **Checkpoint** | Mỗi giai đoạn kết thúc bằng block `✅ CHECKPOINT` — Agent DỪNG và chờ người dùng feedback. |
| **Handoff artifact** | File output của giai đoạn trước là input cho giai đoạn sau. |
| **Không skip** | Tuyệt đối không code khi chưa chốt xong thiết kế UI/API/Database của kịch bản đang chạy. **NGOẠI LỆ:** Với các task cực nhỏ hoặc bối cảnh đã quá rõ ràng, Agent có thể đề xuất `skip` một số bước (VD: G1 SRS) trong `task.md` để đi nhanh hơn sau khi người dùng đồng ý. |
| **Tự động hóa** | Ưu tiên dùng Skill để tự tìm hiểu (Self-research) thay vì hỏi người dùng quá nhiều ở bước chuẩn bị. |

---

## 📋 Schema `task.md` (Agent tạo ngay khi nhận lệnh)

Ngay khi nhận lệnh, Agent cần tạo `task.md` với `scenario` phù hợp để quản lý luồng công việc:

```yaml
# task.md
feature: "[Tên tính năng]"
started_at: "YYYY-MM-DD"
scenario: "frontend_exists" # Các giá trị: from_scratch | frontend_exists | backend_exists | integration_only
status: "in_progress"       # in_progress | blocked | done

phases:
  # ... danh sách các bước tùy thuộc vào Kịch bản được chọn
blockers: []
```

---

## 🌟 GIAI ĐOẠN 0: Đại hội Chuyên gia & Xác định Kịch bản (Context & Scenario)

*Mục tiêu: Đọc bối cảnh, hiểu thực trạng và chọn hướng đi phù hợp.*

**Bước 1: Phân tích & Đề xuất (Product + UX + Tech)**
- Agent tự thảo luận nội bộ để lường trước các vấn đề nghiệp vụ, giao diện, kiến trúc.

**Bước 2: Chọn Kịch bản (Scenario Selection)**
Dựa trên yêu cầu của người dùng, Agent xác định 1 trong 4 kịch bản sau:

### 🚀 Kịch bản A: Fullstack từ số 0 (From Scratch)
*Dự án chưa có gì về tính năng này. Cần làm từ A-Z.*
- **Luồng:** G1 (Đặc tả SRS) ➡️ G2 (Thiết kế Stitch UI) ➡️ G3 (Hợp đồng API) ➡️ G4 (Code BE & FE) ➡️ G5 (Kiểm thử).

### 🎨 Kịch bản B: Đã có Frontend (Cần làm Backend & Tích hợp)
*Giao diện đã dựng sẵn, cần làm Backend để ráp vào.*
- **G1-B (Phân tích UI & Luồng người dùng):** 
  - Bắt buộc dùng skill đọc hiểu Frontend.
  - Phân tích cây cấu trúc component liên quan.
  - Đọc code truy xuất luồng trải nghiệm (Flow). (VD: `Thêm vào giỏ hàng` -> `Mở Giỏ hàng` -> `Trang Checkout` -> `Thanh toán` -> `Enrollment`).
- **G2-B (Lên Task List Backend):** Dựa vào Flow UI, tạo Hợp đồng API & Thiết kế Database tương thích 100% với Frontend.
- **G3-B (Coding):** Viết CQRS Handlers, Entity, Controller bên Backend.
- **G4-B (Tích hợp):** Gắn API thực tế vào Frontend ➡️ Kiểm thử toàn diện.

### ⚙️ Kịch bản C: Đã có Backend (Cần làm Frontend & Tích hợp)
*Hệ thống API đã có, cần lên giao diện để sử dụng.*
- **G1-C (Phân tích Backend):** Đọc Swagger / API Contract / DB Schema để hiểu luồng dữ liệu & DTO.
- **G2-C (Thiết kế UI):** Lên ý tưởng giao diện (Stitch Mockup) và Code Frontend theo chuẩn thiết kế "Lucid Curator".
- **G3-C (Tích hợp):** Gọi API BE vào FE ➡️ Kiểm thử.

### 🔗 Kịch bản D: Chỉ Tích hợp & Kiểm thử (QA & Bug Hunting)
*FE và BE đã có, chỉ cần ráp nối, rà lỗi và làm mượt.*
- **G1-D:** Đánh giá thực trạng kết nối FE-BE.
- **G2-D:** Lên ý tưởng Test Cases, thảo luận Edge Cases (CORS, sai format JSON, loading state).
- **G3-D:** Chạy Test trực tiếp (Browser tool) & Sửa bug.

> ✅ **CHECKPOINT G0**
> Agent tóm tắt Kịch bản đã chọn và Task List tương ứng. Hỏi: *"Kịch bản và các bước này đã đúng ý bạn chưa? Gõ `approve` để tiến hành bước tiếp theo."*

---

## CÁC GIAI ĐOẠN CHI TIẾT (Áp dụng theo Kịch bản đã chọn)

### Giai đoạn 1 — Đặc tả Tính năng & Nghiệp vụ (SRS)
Tạo `.docs/specs/[feature_name]_srs.md` (Gồm User Story, Acceptance Criteria, UI States, Data Dictionary...).

### Giai đoạn 2 — Thiết kế UI với Stitch (Reference)
Sử dụng `stitch-ui-design` skill để tạo Variant, chốt Vibe giao diện theo chuẩn "Lucid Curator" (Màu oklch, Glassmorphism). Bàn giao qua `design_handoff.md`.

### Giai đoạn 3 — Phác thảo Kiến trúc Frontend & API
Chốt hợp đồng API tại `api_flow_contract.md`. Liệt kê Request/Response, Status code.

### Giai đoạn 4 — Thực thi Song kiếm hợp bích (BE & FE)
- **Frontend:** Code Layout -> Components -> Hooks (ưu tiên dùng Mock Data trước nếu làm From Scratch).
- **Backend:** Cấu hình EF Core, CQRS (MediatR), Controller. (Luôn `Compile Check` trước khi tích hợp).
- Thay Mock Data bằng API thật.

### Giai đoạn 5 — Kiểm thử & Hoàn thiện (QA)
- Khởi động Trình duyệt ảo (Browser Testing).
- Săn bug (Network/Console errors), cập nhật Swagger.
- Bàn giao qua `walkthrough.md` liệt kê các thay đổi.

---

## 🧭 Bảng điều hướng Skill (Skill Routing Table)

| Tình huống | Skill khuyên dùng | Link tham chiếu |
|---|---|---|
| Phân tích & Code UI | `stitch-ui-design` | [.agents/skills/stitch-ui-design/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/stitch-ui-design/SKILL.md) |
| Phát triển Frontend | `frontend-design`, `react-patterns` | [.agents/skills/frontend-design/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/frontend-design/SKILL.md) |
| Phát triển Backend | `dotnet-backend`, `api-patterns` | [.agents/skills/dotnet-backend/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/dotnet-backend/SKILL.md) |
| Kiến trúc Database | `database-design` | [.agents/skills/database-design/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/database-design/SKILL.md) |
| Kiểm duyệt kiến trúc / Code | `code-review` | [.agents/skills/code-review/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/code-review/SKILL.md) |
| Kiểm thử & QA | `webapp-testing` | [.agents/skills/webapp-testing/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/webapp-testing/SKILL.md) |

*Workflow version 4.0 — Tối ưu hóa sâu sắc với Kịch bản bắt đầu linh hoạt cho LearnSphere (YaYa)*
