# 🧩 Workflow: Tích hợp Fullstack từ Frontend có sẵn (FE-First Integration)

Quy trình này dành riêng cho trường hợp bạn **đã có sẵn các UI Components / Giao diện Frontend**, nhưng chưa có Backend hoặc chưa ghép nối chúng thành một luồng (flow) hoàn chỉnh.

**QUY TẮC CỐT LÕI:**
- **FE Drives BE**: Dữ liệu mà Frontend cần (Mock Data/Props) sẽ quyết định cấu trúc của API và Database.
- **Tận dụng tối đa**: Không code lại UI nếu đã có sẵn. Tập trung vào việc "ráp nối" (wiring) State và gọi API.
- **Contract First**: Phải chốt API Contract dựa trên nhu cầu của UI trước khi bắt tay code Backend.

---

## Giai đoạn 1: Khảo sát & Phân tích Frontend (Component Audit)
*Mục tiêu: Hiểu rõ các Component đang có gì và cần dữ liệu gì.*

1. **Gom nhóm Component**: 
   - Agent quét các file FE hiện tại (pages, components) mà người dùng chỉ định.
   - Xác định vai trò của từng Component trong luồng tính năng mới.
2. **Trích xuất Data Requirements**:
   - Phân tích Props và Mock Data đang được sử dụng tạm (hardcode) trong các Component này.
   - Xác định các Actions/Events (ví dụ: `onClick`, `onSubmit`) cần gọi API lên server.
3. **Quy hoạch State Management**:
   - Quyết định dữ liệu nào dùng Local State (React `useState`), dữ liệu nào là Server State (TanStack Query), và dữ liệu nào dùng Global State (Zustand).

## Giai đoạn 2: Thiết kế Ngược (Reverse Engineering BE từ FE)
*Mục tiêu: Xây dựng hợp đồng API (Contract) và Database dựa trên nhu cầu của giao diện.*

1. **API Flow Contract**: 
   - Agent tạo đặc tả API.
   - Định nghĩa chính xác Request/Response JSON DTOs sao cho **khớp 100% với Props** mà FE đang cần hiển thị.
2. **Thiết kế Database**:
   - Từ các JSON DTOs, Agent đề xuất các Entity (Domain layer) và quan hệ Database tương ứng.
3. **🚩 Checkpoint**: Trình bày API Contract và DB Schema để người dùng duyệt trước khi code.

## Giai đoạn 3: Xây dựng Backend (Clean Architecture & CQRS)
*Mục tiêu: Hiện thực hóa logic phía Server.*

1. **Domain & Infrastructure**: Tạo Entities, cấu hình EF Core (Fluent API) và tạo Database Migration.
2. **Application (CQRS)**: Viết các MediatR Queries (để cấp data cho FE) và Commands (để xử lý form/action từ FE).
3. **API Controllers**: Viết các Controller mỏng, map HTTP requests vào MediatR.
4. **Compile Check**: Chạy `dotnet build` nội bộ để đảm bảo code BE không có lỗi biên dịch.

## Giai đoạn 4: Ghép nối Frontend (Wiring & Integration)
*Mục tiêu: Thổi hồn vào các Component tĩnh bằng dữ liệu thật.*

1. **API Client Integration**:
   - Xóa bỏ Mock Data, thay thế bằng `useQuery` (đọc) và `useMutation` (ghi) thông qua TanStack Query.
2. **Lắp ráp Layout hoàn chỉnh**:
   - Đặt các Component rời rạc vào một Page Layout hoặc Modal hoàn chỉnh.
   - Xử lý mượt mà các trạng thái: Loading skeleton, Error boundaries, và Empty states (áp dụng thiết kế "Lucid Curator").
3. **Compile Check**: Chạy kiểm tra TypeScript để bắt lỗi type mismatch giữa API Response và FE Props.

## Giai đoạn 5: QA & Hoàn thiện (End-to-end Verification)
1. **Data Flow Test**: Thử thao tác trên UI giả lập và kiểm tra xem dữ liệu có lưu xuống DB qua API không, và chiều ngược lại.
2. **Kiểm tra UI/UX**:
   - Đảm bảo khi có dữ liệu thật (thậm chí dữ liệu dài/ngắn bất thường) không làm vỡ Layout.
3. **🚩 Checkpoint cuối**: Bàn giao luồng tính năng hoàn chỉnh cho người dùng kiểm thử trên trình duyệt.

---

## 🧭 Bảng điều hướng Skill (Skill Routing Table)

| Task | Skill cần dùng | Link tham chiếu |
| :--- | :--- | :--- |
| Lắp ráp Layout/Page | `frontend-page-layout` | [.agents/skills/frontend-page-layout/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/frontend-page-layout/SKILL.md) |
| Cập nhật Component & API | `frontend-react-component` | [.agents/skills/frontend-react-component/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/frontend-react-component/SKILL.md) |
| Xây dựng CQRS Handler | `backend-cqrs-handler` | [.agents/skills/backend-cqrs-handler/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/backend-cqrs-handler/SKILL.md) |
| Entity & Database Migration | `database-migration` | [.agents/skills/database-migration/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/database-migration/SKILL.md) |

**Cách bắt đầu lệnh:** `/fe-first-integration [Tên luồng tính năng] - [Đường dẫn/Tên các file FE component đã có sẵn]`
