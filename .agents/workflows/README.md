# LearnSphere Agent Workflows

Thư mục này chứa các **Workflows (Luồng làm việc)** dành cho trợ lý AI (Agent). Workflows là các hướng dẫn từng bước (step-by-step) được định dạng bằng Markdown, giúp AI thực hiện các tác vụ phức tạp một cách có hệ thống, đồng nhất và tuân thủ chặt chẽ các quy chuẩn kiến trúc của dự án LearnSphere (YaYa).

## 🚀 Workflows làm gì?
- **Định hướng tư duy**: Cung cấp cấu trúc logic để AI không bỏ sót các bước quan trọng (ví dụ: luôn phải phân tích root cause trước khi fix bug).
- **Tiêu chuẩn hóa**: Đảm bảo mọi tính năng, bản sửa lỗi hay kịch bản kiểm thử đều tuân theo cùng một bộ quy tắc (Clean Architecture, CQRS, Tailwind v4, v.v.).
- **Tự động hóa**: Hỗ trợ chạy các lệnh tự động an toàn (thông qua các chú thích `// turbo` hoặc `// turbo-all`).

## 📚 Danh sách các Workflows và Khi nào nên sử dụng

Bạn có thể gọi trực tiếp một workflow bằng cách gõ câu lệnh (slash command) tương ứng trong chat.

### 1. Phân tích và Sửa Lỗi (`/bug-triage`)
- **Tệp**: `bug-triage.md`
- **Khi nào sử dụng**: Khi hệ thống xảy ra lỗi (bug), crash, cấu hình sai, hoặc hoạt động không đúng như thiết kế.
- **Quy trình thực hiện**: 
  1. Thu thập thông tin (Logs, môi trường).
  2. Tái hiện lỗi.
  3. Phân tích nguyên nhân gốc rễ (Root Cause Analysis).
  4. Đề xuất & thực hiện bản sửa lỗi tối thiểu (Minimal Fix).
  5. Kiểm thử hồi quy (Regression Testing).

### 2. Triển khai & Kiểm tra mã nguồn (`/deploy-check`)
- **Tệp**: `deploy-check.md`
- **Khi nào sử dụng**: Trước khi đẩy code (push code) lên Git, merge nhánh, hoặc chuẩn bị deploy lên môi trường Staging/Production.
- **Quy trình thực hiện**: 
  1. Kiểm tra Type & Lint (Frontend + Backend).
  2. Xác minh quá trình Build (chạy lệnh build).
  3. Kiểm tra tự động các bài test.
  4. (Tùy chọn) Chạy trình duyệt để preview UI.

### 3. Phát triển Tính năng Fullstack (`/new-feature-fullstack`)
- **Tệp**: `new-feature-fullstack.md`
- **Khi nào sử dụng**: Khi bạn yêu cầu phát triển một tính năng mới hoàn chỉnh bao gồm cả Frontend (UI) và Backend (API, DB).
- **Quy trình thực hiện**: 
  1. Lên kế hoạch (Planning).
  2. Xây dựng Domain Model & Database Migration.
  3. Viết CQRS Handlers (Application Layer).
  4. Tạo API Controller.
  5. Phát triển Frontend Components (React, Zustand, TanStack Query).
  6. Tích hợp và Xác minh (E2E Verification).

### 4. Đảm bảo Chất lượng & Kiểm thử (`/testing-quality`)
- **Tệp**: `testing-quality.md`
- **Khi nào sử dụng**: Khi cần bổ sung Unit Test, Integration Test cho code hiện tại, hoặc muốn kiểm tra độ phủ code (Code Coverage).
- **Quy trình thực hiện**: 
  1. Xác định các units cần test.
  2. Viết test cho Backend (xUnit + Moq).
  3. Viết test cho Frontend (Vitest + React Testing Library).
  4. Phân tích kết quả test và code coverage.

### 5. Tư duy & Lên ý tưởng (`/thinking-ideation`)
- **Tệp**: `thinking-ideation.md`
- **Khi nào sử dụng**: Khi bạn cần AI brainstorm, phân tích kiến trúc, lựa chọn công nghệ, hoặc khi yêu cầu có độ mơ hồ cao cần làm rõ trước khi code.
- **Quy trình thực hiện**: 
  1. Phân tích yêu cầu (Requirements Analysis).
  2. Nghiên cứu giải pháp.
  3. Đề xuất nhiều phương án (kèm phân tích Trade-off).
  4. Trình bày dưới dạng tài liệu để bạn quyết định.

---

💡 **Mẹo**: Bất cứ khi nào bạn muốn AI tuân theo một quy trình chuyên nghiệp cho một công việc cụ thể, hãy dùng lệnh `/[tên-workflow]` (ví dụ: `Hãy dùng /new-feature-fullstack để tạo tính năng quản lý giỏ hàng`). AI sẽ tự động đọc tệp markdown tương ứng và bắt đầu từng bước.
