---
name: backend-api-endpoint
description: >
  Creates or modifies ASP.NET Core API controllers and endpoints for
  LearnSphere. Enforces RESTful conventions, thin controller pattern
  (MediatR dispatch only), proper HTTP status codes, authorization
  attributes, and ProducesResponseType annotations. Use when creating
  new API routes or modifying existing controllers.
---

# Backend API Endpoint Skill

## When to Use
- Creating new API controllers
- Adding endpoints to existing controllers
- Implementing authorization on routes
- Handling file uploads or streaming
- Defining request/response contracts

## Controller Template
```csharp
[ApiController]
[Route("api/[controller]")]
public class CoursesController : ControllerBase
{
    private readonly IMediator _mediator;

    public CoursesController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    [Authorize(Roles = "Instructor")]
    [ProducesResponseType(typeof(Guid), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Create([FromBody] CreateCourseCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess
            ? CreatedAtAction(nameof(GetById), new { id = result.Value }, result.Value)
            : BadRequest(result.Error);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(CourseDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetCourseDetailQuery(id));
        return result.IsSuccess ? Ok(result.Value) : NotFound(result.Error);
    }
}
```

## REST Conventions
| Action | Verb | Status | Route |
|:-------|:-----|:-------|:------|
| Create | POST | 201 Created | `/api/courses` |
| Get one | GET | 200 OK | `/api/courses/{id}` |
| Get list | GET | 200 OK | `/api/courses?page=1&size=20` |
| Update full | PUT | 200 OK | `/api/courses/{id}` |
| Update partial | PATCH | 200 OK | `/api/courses/{id}` |
| Delete | DELETE | 204 NoContent | `/api/courses/{id}` |

## Rules
- Controllers are **THIN** — only receive request and dispatch to MediatR
- Always add `[ProducesResponseType]` for Swagger documentation
- Use `[Authorize(Roles = "...")]` for role-based access
- Pagination: offset-based, default `page=1, size=20`
- Route parameters: use type constraints `{id:guid}`, `{slug}`
- File location: `ELearning.Api/Controllers/<Name>Controller.cs`
