# Code Guardrails — Absolute Prohibitions

## Backend (C# / .NET 8)
- **NEVER** inject `DbContext` directly — always use `IUnitOfWork`
- **NEVER** throw HTTP exceptions from Application layer — return `Result.Failure(message)`
- **NEVER** hardcode prices — use `IPriceMatrixCache.GetPrice(PriceTierId, currencyCode)`
- **NEVER** abuse `.Include()` for display-only fields — use `_identityService.GetUserNameByIdAsync()`
- **NEVER** run long tasks in request pipeline — use Hangfire (email/sync) or RabbitMQ (video transcode)
- **NEVER** write business logic in Controllers — controllers only dispatch to MediatR
- **NEVER** separate Command/Query and Handler into different files — always co-locate them in the same file
- **NEVER** return raw `Result<T>` from Controllers — always return `Ok(result.Data)` for success and `BadRequest(result.Message)` for failure

## Frontend (React / TypeScript)
- **NEVER** use `import { Type }` for interfaces/types — use `import type { Type }`
- **NEVER** use hex colors when an oklch CSS variable token exists in `src/index.css`
- **NEVER** use `any` type
- **NEVER** use direct `fetch()` — use TanStack Query + axios instance
- **NEVER** use 1px borders for section separation — use background color shifts (Lucid Curator)
- **NEVER** use inline styles

## Process
- **NEVER** leave dev servers (`dotnet run`, `npm run dev`) running after completing a task
- **NEVER** create a separate `/docs` directory — use co-located `.readme.md` files
