---
name: deploy-check
description: Pre-deployment verification workflow for LearnSphere. Runs type checking, linting, build verification, and optional browser preview before pushing code.
---

# Workflow: Deploy Check

## Purpose
Pre-deployment verification to ensure code quality and catch errors early before pushing or deploying.

## Steps

### Step 1: Backend Build Verification
```powershell
# From ELearningLevelMax/
dotnet build ELearning.sln
```
- If failed: list errors and propose fixes.
- If passed: proceed to next step.

### Step 2: Frontend TypeScript Type Checking
```powershell
# From frontend/
npx tsc --noEmit
```
- If type errors exist: list them and propose fixes.
- If passed: proceed to next step.

### Step 3: Frontend Linting
```powershell
# From frontend/
npx eslint src/ --max-warnings 0
```
- If warnings exist: list them and ask if the user wants to fix.
- If clean: proceed to next step.

### Step 4: Frontend Production Build
```powershell
# From frontend/
npm run build
```
- Verify that the `dist/` directory is created successfully.
- Ensure bundle size is within reasonable limits.

### Step 5: Browser Preview & UI Verification (Optional)
- If requested: run `npm run preview`.
- Use `browser_subagent` to open localhost.
- Take screenshots of key pages: Landing, Explore, Course Detail.
- Confirm UI renders correctly.

### Step 6: Final Verification Report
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
