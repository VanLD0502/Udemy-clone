# Quality Standards — Mandatory Practices

## Documentation
- When modifying a file that has a `.readme.md` companion → **MUST update** the readme
- When creating a new file with side effects, complex logic, or glue-point functions → **MUST create** a `.readme.md` companion
- Readme format: `{full_filename}.readme.md` in the same directory

## Backend Quality
- All Command/Query handlers **MUST** return `Result<T>`
- All Commands (write operations) **MUST** use UnitOfWork transaction: `BeginTransaction → SaveChanges → Commit` (catch → Rollback)
- All Queries **MUST** be read-only (no SaveChanges)

## Frontend Quality
- State management tiers: Zustand (global) → TanStack Query (server) → useState (local UI)
- UI primitives in `src/components/ui/` using shadcn/ui pattern (Radix + CVA)
- Icons: Lucide React (primary), Material Symbols (secondary)

## After Completing Work
- Report which files were changed and why
- If data flow changed → update or create `.readme.md`
- Kill all background processes unless user explicitly requests otherwise
- Use `clean-all.ps1` at backend root when encountering cache-related build errors
