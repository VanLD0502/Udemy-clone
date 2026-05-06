# 🔍 Workflow: Ráp nối & Kiểm duyệt Toàn trình (Integration & Audit)

Quy trình này dành riêng cho trường hợp **MỌI THỨ ĐÃ CÓ SẴN** (đã có Frontend UI, Backend Entities, API Endpoints) nhưng chưa được kết nối với nhau, hoặc cần một "bộ não" đánh giá lại toàn bộ luồng xử lý trước khi ráp nối thực tế.

**QUY TẮC CỐT LÕI:**
- **Audit First**: Luôn đánh giá cấu trúc và kiến trúc hiện tại trước khi bắt tay viết code kết nối. Không nhắm mắt ráp code nếu luồng đang có vấn đề.
- **Trade-off Analysis**: Phải chỉ ra được ưu/nhược điểm của cách tiếp cận hiện tại (ví dụ: dư thừa API call, lưu State không hợp lý, hiệu năng kém).
- **Rule Strictness**: Đối chiếu gắt gao với các tiêu chuẩn của dự án (Clean Architecture, CQRS MediatR, Thiết kế UI Lucid Curator).

---

## Giai đoạn 1: Khảo sát & Vẽ sơ đồ luồng (Flow Mapping)
*Mục tiêu: Đọc hiểu và hệ thống hóa lại bức tranh tổng thể giữa FE và BE.*

1. **Khảo sát Hiện trạng**:
   - Agent quét các Endpoint (API Controller, MediatR Handlers, DTOs) liên quan.
   - Agent quét các Entity và cấu trúc Database tương ứng.
   - Agent quét các UI Component (Pages, Modals, Forms) ở thư mục FE.
2. **Đề xuất Luồng (Flow Proposal)**:
   - Dựng luồng thao tác tuần tự (Sequence): `User Action` -> `FE State Management` -> `API Call` -> `BE Handler` -> `Database` -> `Response` -> `FE Update`.
   - Liệt kê các trạng thái trung gian bắt buộc phải xử lý (Loading, Validation Error, Server Error, Retry mechanisms).
3. **🚩 Checkpoint 1**: Gửi sơ đồ luồng cho người dùng xem xét.

## Giai đoạn 2: Phân tích Ưu/Nhược điểm & Rủi ro (Trade-off Analysis)
*Mục tiêu: Phản biện lại các cấu trúc hiện có xem đã tối ưu và logic chưa.*

1. **Đánh giá Cấu trúc FE**:
   - State Management: Đang dùng Local State có bị Props Drilling (truyền props qua quá nhiều cấp) không? Có nên đẩy vào Zustand store không?
   - Data Fetching: Có tình trạng gọi API nối tiếp nhau (waterfall requests) làm chậm trang không?
2. **Đánh giá Cấu trúc BE**:
   - Payload: DTO trả về có mang quá nhiều dữ liệu thừa (Over-fetching) hoặc thiếu (Under-fetching) so với FE UI cần hiển thị không?
   - Network: API có bị chatty (FE phải gọi quá nhiều API nhỏ lẻ để hiển thị một trang) không? Có nên đề xuất gộp Query Handler?
3. **Phân tích Ưu & Nhược**:
   - Agent lập bảng liệt kê Ưu/Nhược điểm của flow hiện tại.
   - Đề xuất các phương án **Tối ưu kiến trúc** để người dùng cân nhắc chốt trước khi tiến hành code.

## Giai đoạn 3: Săn lỗi Vi phạm (Anti-pattern Audit)
*Mục tiêu: Dò tìm các "bad smells" vi phạm nguyên tắc thiết kế lõi của LearnSphere.*

1. **Kiểm tra Backend (Architecture Rule-Check)**:
   - API Controller có "béo" (chứa logic if-else) không? (Quy tắc: Bắt buộc Controllers phải rất mỏng, chỉ dùng `ISender.Send`).
   - Tầng Application có throw Exception trực tiếp thay vì trả về `Result<T>` pattern không?
   - CQRS Command có vi phạm: chèn logic truy vấn phức tạp vào Command thay vì tách biệt không?
   - Repository: Có Inject thẳng `DbContext` vào Handler thay vì dùng `IUnitOfWork` không?
2. **Kiểm tra Frontend (UI/UX Rule-Check)**:
   - Giao diện có lạm dụng đường viền 1px cứng nhắc chia cắt section không? (Vi phạm "No-Line Rule").
   - Việc phối màu, font chữ có tuân thủ bộ thiết kế "Lucid Curator" (oklch, Lexend, Inter) chưa?
   - Thiết kế thiếu mượt mà (thiếu Glassmorphism, Micro-animations ở các nút bấm hoặc form)?

## Giai đoạn 4: Tiến hành Ráp nối (The Wiring)
*Mục tiêu: Gắn dữ liệu sống vào FE dựa trên luồng đã chốt.*

1. **Tạo API Services (FE)**: Viết các hàm fetcher call API tại tầng service FE.
2. **Tích hợp TanStack Query**: Tạo custom hooks `use[Feature]Query` (nhận dữ liệu) và `use[Feature]Mutation` (cập nhật dữ liệu).
3. **Cập nhật UI Components**:
   - Gắn dữ liệu thật vào giao diện.
   - Xử lý UX mượt mà (Ví dụ: Thêm Toast notifications dùng Sonner khi thành công/thất bại, vô hiệu hóa nút bấm/hiện Spinner khi đang submit).
4. **Integration Compile Check**: Chạy kiểm tra TypeScript (`tsc`) trên FE để rà soát lỗi Type mismatch giữa Endpoint Response và FE Props.

## Giai đoạn 5: Rà soát & Bàn giao cuối (Final QA)
1. **Kiểm tra End-to-End**: Mô phỏng tương tác từ FE, quan sát network call, và xem dữ liệu có thay đổi đúng dưới Database (BE) hay không.
2. **Báo cáo Tích hợp (Wiring Report)**: 
   - Tổng kết những component/endpoint đã được nối với nhau.
   - Ghi nhận những "Nợ kỹ thuật" (Technical Debt) còn tồn đọng nếu người dùng quyết định bỏ qua các cảnh báo tối ưu ở Giai đoạn 2 và 3.

---

## 🧭 Bảng điều hướng Skill (Skill Routing Table)

| Task | Skill cần dùng | Link tham chiếu |
| :--- | :--- | :--- |
| Kiểm duyệt Tổng thể & Anti-pattern | `code-review` | [.agents/skills/code-review/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/code-review/SKILL.md) |
| Cập nhật State & Fetching (FE) | `frontend-react-component` | [.agents/skills/frontend-react-component/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/frontend-react-component/SKILL.md) |
| Sửa đổi API/CQRS (nếu cần tinh chỉnh) | `backend-cqrs-handler` | [.agents/skills/backend-cqrs-handler/SKILL.md](file:///d:/AMyProjectWeb/YaYa/.agents/skills/backend-cqrs-handler/SKILL.md) |

**Cách bắt đầu lệnh:** `/integration-audit [Tên luồng/tính năng] - [Danh sách các thư mục/file FE và BE hiện có]`
