---
name: backend-cqrs-handler
description: >
  Creates or modifies CQRS Command and Query handlers for the LearnSphere
  .NET 8 backend. Enforces Clean Architecture layer rules, MediatR pattern,
  Result<T> return types, UnitOfWork transactions for Commands, read-only
  Queries, and proper error handling. Use when creating any new handler,
  command, query, or modifying business logic in the Application layer.
---

# Backend CQRS Handler Skill

## When to Use
- Creating a new Command or Query handler
- Adding business logic to Application layer
- Implementing data mutations with transactions
- Creating read-only query endpoints

## Architecture Layer Rules
```
Domain (entities, value objects, enums) — ZERO external dependencies
  ↑
Application (handlers, DTOs, interfaces) — references Domain only
  ↑
Infrastructure (EF Core, services) — references Application + Domain
  ↑
Api (controllers, middleware) — composition root, references all
```

## Command vs Query Decision
| | Command | Query |
|:---|:---|:---|
| Purpose | Write / mutate data | Read-only |
| Transaction | REQUIRED (UnitOfWork) | NOT needed |
| Return | `Result<T>` | `Result<T>` |
| Side effects | DB, notifications, email | None |
| Naming | `Verb+Noun+Command` | `Get/List/Search+Noun+Query` |
| File location | `Features/{Feature}/Commands/{Action}/` | `Features/{Feature}/Queries/{Action}/` |

## Command Handler Template
```csharp
// File: Features/Courses/Commands/CreateCourse/CreateCourseHandler.cs
public class CreateCourseHandler
    : IRequestHandler<CreateCourseCommand, Result<Guid>>
{
    private readonly IUnitOfWork _unitOfWork;

    public CreateCourseHandler(IUnitOfWork unitOfWork)
        => _unitOfWork = unitOfWork;

    public async Task<Result<Guid>> Handle(
        CreateCourseCommand request, CancellationToken ct)
    {
        // 1. Validate business rules
        // 2. Create domain entity
        var entity = new Course { /* ... */ };

        // 3. Transaction block (MANDATORY for Commands)
        await _unitOfWork.BeginTransactionAsync(ct);
        try
        {
            _unitOfWork.Repository<Course>().Add(entity);
            await _unitOfWork.SaveChangesAsync(ct);
            await _unitOfWork.CommitAsync(ct);
            return Result<Guid>.Success(entity.Id);
        }
        catch
        {
            await _unitOfWork.RollbackAsync(ct);
            throw;
        }
    }
}
```

## Query Handler Template
```csharp
// File: Features/Courses/Queries/GetCourseDetail/GetCourseDetailHandler.cs
public class GetCourseDetailHandler
    : IRequestHandler<GetCourseDetailQuery, Result<CourseDetailDto>>
{
    private readonly IGenericRepository<Course> _courseRepo;
    private readonly IIdentityService _identityService;

    public async Task<Result<CourseDetailDto>> Handle(
        GetCourseDetailQuery request, CancellationToken ct)
    {
        var course = await _courseRepo.GetByIdAsync(request.CourseId);
        if (course is null)
            return Result<CourseDetailDto>.Failure("Course not found");

        // Use identity service for display names (NOT .Include(c => c.User))
        var instructorName = await _identityService
            .GetUserNameByIdAsync(course.InstructorId);

        return Result<CourseDetailDto>.Success(new CourseDetailDto { /* map */ });
    }
}
```

## Critical Rules
- Feature namespace = **plural**: `Features/Courses`, `Features/Enrollments`
- Display-only user info → `_identityService.GetUserNameByIdAsync()`, NOT `.Include()`
- Price lookups → `IPriceMatrixCache.GetPrice(PriceTierId, currencyCode)`
- Background jobs: Hangfire (email/sync), RabbitMQ (video transcode)

## Reference Files
- UnitOfWork: `ELearning.Application/IRepositories/IUnitOfWork.cs`
- Repository: `ELearning.Application/IRepositories/IGenericRepository.cs`
- Example handler: `Features/Enrollments/Commands/EnrollCourseHandler.cs`
- Payment handler: `Features/Payments/Commands/CreateOrder/CreateOrderHandler.cs`
