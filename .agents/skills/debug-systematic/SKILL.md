---
name: debug-systematic
description: >
  Performs systematic debugging using a structured 5-step methodology:
  Collect, Reproduce, Isolate, Fix, Verify. Enforces root cause analysis
  before applying fixes, minimal change principle, and regression testing.
  Use for any bug investigation, error troubleshooting, or unexpected
  behavior analysis.
---

# Systematic Debug Skill

## When to Use
- Investigating any bug, error, or unexpected behavior
- Troubleshooting build failures, runtime errors, or UI glitches
- Analyzing error logs or stack traces
- Performance issues or intermittent failures

## The 5-Step Debug Process

### Step 1: COLLECT Information
Before touching code, gather:
- Exact error message and stack trace
- Reproduction steps (what user did)
- Expected behavior vs actual behavior
- Environment (browser, OS, .NET version, Node version)
- Recent changes that might have caused the issue

### Step 2: REPRODUCE the Bug
- Follow the reproduction steps exactly
- Use browser_subagent to reproduce UI bugs visually
- Run the specific failing command/endpoint
- Capture evidence: screenshots, console logs, API responses
- If cannot reproduce → ask user for more details, do NOT guess

### Step 3: ISOLATE the Root Cause
**Think step-by-step. Do NOT jump to fix.**
- Trace the code flow from entry point to failure point
- Use grep to find all related code paths
- Check recent Git changes: `git log --oneline -10`
- For backend: check handler → repository → database
- For frontend: check component → hook → API call → store
- Narrow down to: **which file, which line, which logic is wrong**

### Step 4: FIX (Minimal Change)
- Apply the **smallest possible fix** that addresses the root cause
- Do NOT refactor unrelated code while fixing a bug
- Do NOT introduce new patterns while fixing a bug
- If the fix requires architectural changes → propose a plan first
- Update `.readme.md` if the fix changes data flow

### Step 5: VERIFY
- Reproduce the original bug → confirm it's fixed
- Test related flows → confirm no regression
- Use browser_subagent for UI verification
- Run build commands to ensure no compilation errors
- Report: what was wrong, why, and what was changed

## Output Format
```
🐛 Bug: [one-line description]
📍 Root Cause: [file:line — what was wrong]
🔧 Fix: [what was changed and why]
✅ Verified: [how the fix was confirmed]
```

## Anti-Patterns to AVOID
- ❌ Applying a "guess fix" without understanding the root cause
- ❌ Changing multiple things at once hoping one works
- ❌ Refactoring during a bug fix
- ❌ Saying "it should work now" without verification
