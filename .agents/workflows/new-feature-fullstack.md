---
name: new-feature-fullstack
description: >
  End-to-end workflow for implementing a new fullstack feature in
  LearnSphere. Covers planning, backend domain/handler/controller,
  database migration, frontend component, and verification.
---

# Workflow: New Feature Fullstack

## Mục Đích
Quy trình chuẩn khi thêm một feature mới end-to-end (BE + FE).

## Các Bước

### Bước 1: Phân Tích & Lên Kế Hoạch
- Đọc yêu cầu từ user
- Check Knowledge Items (KI) — xem roadmap có đề cập feature này không
- Xác định: Domain entities cần tạo/sửa, API endpoints, UI screens
- Tạo `implementation_plan.md` với proposed changes
- **⏸️ DỪNG — CHỜ USER APPROVE trước khi code**

### Bước 2: Backend — Domain Layer
- Tạo/sửa Entity trong `ELearning.Domain/Entities/`
- Tạo Value Objects, Enums nếu cần
- Load skill: `backend-cqrs-handler` cho naming conventions

### Bước 3: Backend — Application Layer
- Tạo Command(s) + Handler(s) cho write operations
- Tạo Query/Queries + Handler(s) cho read operations
- Tạo DTOs trong cùng feature folder
- **Checklist:** Result<T> ✓ | UnitOfWork ✓ | Plural namespace ✓

### Bước 4: Backend — API Layer
- Tạo/sửa Controller trong `ELearning.Api/Controllers/`
- Load skill: `backend-api-endpoint` cho REST conventions
- Thêm `[Authorize]`, `[ProducesResponseType]`

### Bước 5: Database Migration (nếu cần)
- Load skill: `database-migration`
- Chạy: `dotnet ef migrations add <Name> -p ELearning.Infrastructure -s ELearning.Api`
- Review migration file trước khi apply
- Chạy: `dotnet ef database update ...`

### Bước 6: Frontend
- Load skill: `frontend-react-component` + `ui-design-system`
- Tạo type definitions trong `src/types/`
- Tạo API service trong `src/api/`
- Tạo TanStack Query hooks trong `src/Query/`
- Tạo component/page theo Lucid Curator design
- Kết nối với Zustand store nếu cần global state

### Bước 7: Verification
- Backend: `dotnet build` toàn solution → phải pass
- Frontend: `npx tsc --noEmit` → phải pass
- Browser test: mở localhost, test flow end-to-end
- Tạo `.readme.md` cho files có side effects
- Tạo `walkthrough.md` tổng kết những gì đã làm
