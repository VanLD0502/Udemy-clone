---
name: new-feature-fullstack
description: End-to-end workflow for implementing a new fullstack feature in LearnSphere. Covers planning, backend domain/handler/controller, database migration, frontend component, and verification.
---

# Workflow: New Feature Fullstack

## Purpose
Standard end-to-end process for implementing a new fullstack feature (BE + FE).

## Steps

### Step 1: Analysis & Planning
- Review user requirements.
- Check Knowledge Items (KI) — see if the feature is mentioned in the roadmap.
- Identify: Domain entities, API endpoints, UI screens.
- Create an `implementation_plan.md` with proposed changes.
- **⏸️ STOP — WAIT FOR USER APPROVAL before coding.**

### Step 2: Backend — Domain Layer Implementation
- Create/modify entities in `ELearning.Domain/Entities/`.
- Create Value Objects and Enums as needed.
- Reference: `backend-cqrs-handler` skill for naming conventions.

### Step 3: Backend — Application Layer (CQRS)
- Create Command(s) and Handler(s) for write operations.
- Create Query/Queries and Handler(s) for read operations.
- Create DTOs within the corresponding feature folder.
- **Checklist:** Result<T> ✓ | UnitOfWork ✓ | Plural namespace ✓

### Step 4: Backend — API Layer (Controllers)
- Create/modify controllers in `ELearning.Api/Controllers/`.
- Load skill: `backend-api-endpoint` for REST conventions.
- Add `[Authorize]` and `[ProducesResponseType]` attributes.

### Step 5: Database Migration (if applicable)
- Load skill: `database-migration`.
- Run: `dotnet ef migrations add <Name> -p ELearning.Infrastructure -s ELearning.Api`.
- Review the migration file before applying.
- Run: `dotnet ef database update ...`

### Step 6: Frontend Implementation
- Load skills: `frontend-react-component` + `ui-design-system`.
- Create type definitions in `src/types/`.
- Implement API service in `src/api/`.
- Create TanStack Query hooks in `src/Query/`.
- Develop component/page following Lucid Curator design principles.
- Connect to Zustand store if global state is required.

### Step 7: Verification & Documentation
- Backend: `dotnet build` the entire solution — must pass.
- Frontend: `npx tsc --noEmit` — must pass.
- Browser test: open localhost and test the end-to-end flow.
- Create/update `.readme.md` for files with side effects.
- Create `walkthrough.md` to summarize the implementation.
