---
name: deploy-check
description: >
  Pre-deployment verification workflow for LearnSphere. Runs type
  checking, linting, build verification, and optional browser preview
  before pushing code. Use before any git push or deployment.
---

# Workflow: Deploy Check

## Mục Đích
Kiểm tra chất lượng code trước khi push/deploy — bắt lỗi sớm.

## Các Bước

### Bước 1: Backend Build Check
```powershell
# Từ ELearningLevelMax/
dotnet build ELearning.sln
```
- Nếu fail → liệt kê errors, đề xuất fix
- Nếu pass → tiếp tục

### Bước 2: Frontend TypeScript Check
```powershell
# Từ frontend/
npx tsc --noEmit
```
- Nếu có type errors → liệt kê, đề xuất fix
- Nếu pass → tiếp tục

### Bước 3: Frontend Lint
```powershell
# Từ frontend/
npx eslint src/ --max-warnings 0
```
- Nếu có warnings → liệt kê, hỏi user có muốn fix
- Nếu clean → tiếp tục

### Bước 4: Frontend Build
```powershell
# Từ frontend/
npm run build
```
- Verify `dist/` được tạo thành công
- Check bundle size không quá lớn

### Bước 5: Browser Preview (Optional)
- Nếu user yêu cầu → chạy `npm run preview`
- Dùng `browser_subagent` mở localhost
- Chụp screenshot các trang chính: Landing, Explore, Course Detail
- Confirm UI render đúng

### Bước 6: Báo Cáo
```
## Deploy Check Report
- ✅/❌ Backend build
- ✅/❌ TypeScript types
- ✅/❌ ESLint
- ✅/❌ Frontend build
- ✅/❌ Browser preview (if tested)
- 📦 Bundle size: X MB
- 🟢 Ready to push / 🔴 Needs fixes
```
