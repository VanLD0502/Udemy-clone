---
name: bug-triage
description: Systematic workflow for triaging, debugging, and fixing bugs in LearnSphere. Includes information collection, reproduction, root cause analysis, minimal fix, and regression testing.
---

# Workflow: Bug Triage

## Purpose
Systematic process for handling bugs to ensure the root cause is fixed without introducing regressions.

## Steps

### Step 1: Information Gathering
- Collect the specific error message and full stack trace.
- Document exact reproduction steps (what the user did).
- Define expected behavior vs. actual behavior.
- Identify the environment: browser, OS, backend logs.
- Ask the user for clarification if information is missing — DO NOT guess.

### Step 2: Reproduce the Bug
- Load skill: `debug-systematic`
- Follow the reproduction steps exactly.
- For UI bugs: use `browser_subagent` to open the page, reproduce, and take screenshots.
- For API bugs: test the endpoint using the terminal (curl or dotnet test).
- Capture evidence: screenshots, console logs, API responses.
- **If unable to reproduce: inform the user and request more details.**

### Step 3: Root Cause Analysis
- **CRITICAL: Do not jump straight to the fix.**
- Trace the code flow step-by-step from the entry point to the failure point.
- Use `grep_search` to find all related code paths.
- Check `git log --oneline -5` to see recent changes.
- Identify exactly: **which file, which line, and which logic is flawed.**
- Explain the root cause to the user before implementing the fix.

### Step 4: Implement Fix (Minimal Change)
- Apply the **smallest possible change** that resolves the root cause.
- DO NOT refactor code while fixing a bug.
- DO NOT add new features while fixing a bug.
- Update `.readme.md` if the fix changes the data flow.

### Step 5: Regression Testing & Verification
- Reproduce the original bug to confirm it is fixed.
- Test 2-3 related flows to ensure no regressions.
- Use `browser_subagent` to verify UI if applicable.
- Run `dotnet build` / `npx tsc --noEmit` to confirm no compilation errors.
- **Final Report Format:**
  ```
  🐛 Bug: [description]
  📍 Root Cause: [file:line — the issue]
  🔧 Fix: [what was changed and why]
  ✅ Verified: [how it was tested]
  ```
