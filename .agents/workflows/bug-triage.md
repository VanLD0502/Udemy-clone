---
name: bug-triage
description: >
  Systematic workflow for triaging, debugging, and fixing bugs in
  LearnSphere. Includes information collection, reproduction, root
  cause analysis, minimal fix, and regression testing.
---

# Workflow: Bug Triage

## Mục Đích
Quy trình chuẩn khi gặp bug — đảm bảo fix đúng root cause, không tạo thêm bug mới.

## Các Bước

### Bước 1: Thu Thập Thông Tin
- Error message / stack trace cụ thể
- Reproduction steps (user làm gì để gặp bug)
- Expected behavior vs actual behavior
- Môi trường: browser, OS, backend logs
- Hỏi thêm user nếu thiếu thông tin — KHÔNG đoán mò

### Bước 2: Reproduce Bug
- Load skill: `debug-systematic`
- Follow reproduction steps chính xác
- Nếu bug liên quan UI → dùng `browser_subagent` mở trang, reproduce, chụp screenshot
- Nếu bug liên quan API → test endpoint bằng terminal (curl hoặc dotnet run + test)
- Capture bằng chứng: screenshot, console log, API response
- **Nếu không reproduce được → báo user, yêu cầu thêm thông tin**

### Bước 3: Root Cause Analysis
- **NGHIÊM CẤM: Không nhảy vào fix ngay!**
- Trace code flow step-by-step từ entry point → failure point
- Dùng `grep_search` tìm tất cả code paths liên quan
- Check `git log --oneline -5` xem thay đổi gần đây
- Xác định: **file nào, dòng nào, logic nào sai**
- Giải thích root cause cho user trước khi fix

### Bước 4: Fix (Minimal Change)
- Áp dụng fix **nhỏ nhất có thể** giải quyết root cause
- KHÔNG refactor code trong lúc fix bug
- KHÔNG thêm feature mới trong lúc fix bug
- Update `.readme.md` nếu fix thay đổi data flow

### Bước 5: Regression Test
- Reproduce lại bug ban đầu → confirm đã fix
- Test 2-3 flow liên quan → confirm không bị ảnh hưởng
- Dùng `browser_subagent` verify UI nếu applicable
- Chạy `dotnet build` / `npx tsc --noEmit` → confirm no errors
- Báo cáo:
  ```
  🐛 Bug: [mô tả]
  📍 Root Cause: [file:line — vấn đề]
  🔧 Fix: [thay đổi gì, tại sao]
  ✅ Verified: [cách kiểm tra]
  ```
