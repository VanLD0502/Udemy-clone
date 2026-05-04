---
name: code-review
description: >
  Performs comprehensive multi-dimensional code review covering correctness,
  security, performance, readability, and project convention adherence.
  Reports findings with severity levels and actionable suggestions.
  Use when reviewing any code changes, doing pre-commit checks, or
  auditing code quality.
---

# Code Review Skill

## When to Use
- Reviewing code changes or pull requests
- Pre-commit quality check
- Investigating potential bugs, security issues, or performance problems
- Auditing code against project conventions

## Review Dimensions

### 1. Correctness
- Does the code do what it's supposed to?
- Are edge cases handled? (null, empty, concurrent access)
- Are transactions properly committed/rolled back?
- Do Result<T> returns cover all code paths?

### 2. Security
- SQL injection via raw queries?
- XSS via unescaped user input?
- Secrets/API keys in code? (.env only)
- Missing [Authorize] on sensitive endpoints?
- CORS misconfiguration?

### 3. Performance
- N+1 query patterns? (`.Include()` abuse vs proper joins)
- Unnecessary allocations in hot paths?
- Missing database indexes for filtered/sorted columns?
- Frontend: unnecessary re-renders? Missing useMemo/useCallback?
- Bundle size: importing entire libraries vs tree-shaking?

### 4. Readability
- Clear variable/function naming?
- Functions < 50 lines? (extract if longer)
- Comments explain "why", not "what"?
- Consistent formatting?

### 5. Convention Compliance
- **Backend:** Clean Architecture layer boundaries respected?
- **Backend:** UnitOfWork for writes, Result<T> for returns?
- **Frontend:** `import type` for types? oklch tokens used?
- **Frontend:** State in correct tier? (Zustand vs TanStack vs useState)
- **Docs:** `.readme.md` created/updated for side-effect code?
- **Naming:** Follows project naming conventions?

## Output Format
For each issue found:
```
🔴 [CRITICAL] path/file.cs:42 — Description of the issue
   💡 Suggestion: How to fix it

🟡 [WARNING] path/file.tsx:18 — Description of concern
   💡 Suggestion: Recommended improvement

🟢 [SUGGESTION] path/file.ts:99 — Minor improvement
   💡 Suggestion: Optional enhancement
```

## Severity Guide
| Level | Icon | Meaning | Action |
|:------|:-----|:--------|:-------|
| Critical | 🔴 | Security holes, data loss risk, crashes | Must fix |
| Warning | 🟡 | Performance issues, code smells, bugs risk | Should fix |
| Suggestion | 🟢 | Readability, minor improvements | Nice to have |

## Summary Template
```
## Review Summary
- Files reviewed: N
- 🔴 Critical: X issues
- 🟡 Warning: Y issues
- 🟢 Suggestion: Z issues
- Overall: [PASS / PASS WITH WARNINGS / NEEDS FIXES]
```
