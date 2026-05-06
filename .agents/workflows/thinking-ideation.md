---
name: thinking-ideation
description: Structured brainstorming and ideation workflow for LearnSphere. Analyzes requirements, researches approaches, proposes multiple options with tradeoff analysis, and lets the user decide.
---

# Workflow: Thinking & Ideation

## Purpose
Structured brainstorming process for exploring ideas or making design decisions with multiple alternatives.

## When to Use
- User asks "How should we do this?"
- Multiple valid approaches exist for a single problem.
- Architectural or technology choices.
- Designing new features not yet in the roadmap.
- Optimizing performance or UX.

## Steps

### Step 1: Requirement Analysis
- Summarize requirements in professional technical terms.
- Identify: Constraints, Goals, and Non-goals.
- Check KI: Does the roadmap mention this? Are there existing precedents?
- Ask clarifying questions if the request is ambiguous.

### Step 2: Research & Exploration
- Search the web for best practices and case studies.
- Review existing code to understand current patterns.
- Identify dependencies and potential impacts.
- Investigate how the community solves similar problems.

### Step 3: Propose 2-3 Alternative Solutions
Present each option using the following format:

```markdown
### Option A: [Name]
**Description:** [1-2 sentences]
**Pros:**
- ...
**Cons:**
- ...
**Effort:** [Low / Medium / High]
**Risk:** [Low / Medium / High]
```

### Step 4: Tradeoff Analysis Table
| Criteria | Option A | Option B | Option C |
|:---------|:------------|:------------|:------------|
| Complexity | ... | ... | ... |
| Performance | ... | ... | ... |
| Maintainability | ... | ... | ... |
| Time to Implement | ... | ... | ... |
| Scalability | ... | ... | ... |

### Step 5: Strategic Recommendation
- Provide a clear recommendation with rationale.
- Clarify: "If priority is X, choose A; if priority is Y, choose B."
- **⏸️ STOP — WAIT FOR USER DECISION.**

### Step 6: Implementation Plan (Post-Approval)
- Transition to the appropriate workflow (new-feature, refactor, etc.).
- Or create a detailed implementation plan.
