---
name: backend-api-endpoint
description: Creates or modifies ASP.NET Core API controllers. Enforces RESTful conventions, thin controllers (MediatR only), proper status codes, and authorization.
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
    [ProducesResponseType(typeof(long), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Create([FromBody] CreateCourseCommand command)
    {
        var result = await _mediator.Send(command);
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }

    [HttpGet("{id:long}")]
    [ProducesResponseType(typeof(CourseDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(long id)
    {
        var result = await _mediator.Send(new GetCourseDetailQuery(id));
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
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
- **API Standard**: Phải tuân thủ nghiêm ngặt [.agents/rules/api-design-standard.md](file:///d:/AMyProjectWeb/YaYa/.agents/rules/api-design-standard.md).
- Controllers are **THIN** — only receive request and dispatch to MediatR
- Always add `[ProducesResponseType]` for Swagger documentation
- Use `[Authorize(Roles = "...")]` for role-based access
- **Mandatory Response Pattern**: Always use the status code from the result: `return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);`.
- **Command/Handler Co-location**: Never separate Command/Query and Handler into different files. Always keep them in the same file.
- Pagination: offset-based, default `page=1, size=20`
- Route parameters: use type constraints `{id:long}`, `{slug}`
- File location: `ELearning.Api/Controllers/<Name>Controller.cs`
