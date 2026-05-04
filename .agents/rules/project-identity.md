# Project Identity — LearnSphere (YaYa)

## Stack
- **Backend:** .NET 8, Clean Architecture (4-layer), CQRS (MediatR), EF Core 8, PostgreSQL, Redis, SignalR, Hangfire, RabbitMQ
- **Frontend:** React 19, TypeScript 5.9, Vite 7, Tailwind CSS v4 (oklch), Zustand, TanStack Query, shadcn/ui, Framer Motion
- **Monorepo:** `ELearningLevelMax/` (backend) · `frontend/` (frontend)

## Architecture
```
Domain → Application → Infrastructure → Api  (one-way, NEVER reference backwards)
```

## Naming Conventions
| Layer | Convention | Example |
|:------|:----------|:--------|
| C# Entity | PascalCase singular | `Course`, `Enrollment` |
| C# Command | Verb+Noun+Command | `CreateCourseCommand` |
| C# Handler | Name+Handler | `CreateCourseHandler` |
| C# DTO | Noun+Dto | `CourseDetailDto` |
| C# Interface | I+Service | `ICourseService` |
| TS Component | PascalCase.tsx | `CourseCard.tsx` |
| TS Store | use+Noun+Store | `useCartStore.ts` |
| TS Type | PascalCase | `CourseDetail` |
| Feature NS | Plural | `Features/Courses` (not `Course`) |
