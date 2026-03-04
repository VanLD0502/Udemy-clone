using System.Security.Claims;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ELearning.Infrastructure.Filters;

public class CheckCourseOwnershipFilter : IAsyncActionFilter
{
    private readonly IUnitOfWork _context;

    public CheckCourseOwnershipFilter(IUnitOfWork unitOfWork)
    {
        _context = unitOfWork;
    }

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        // 1. Lấy CourseId từ Route (ví dụ: /api/courses/{id})
        if (!context.RouteData.Values.TryGetValue("id", out var courseIdRaw))
        {
            context.Result = new BadRequestObjectResult("Thiếu Course ID");
            return;
        }

        var courseId = Guid.Parse(courseIdRaw!.ToString()!);

        // 2. Lấy UserId từ Claims (đã qua Authentication)
        var userId = context.HttpContext.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        // 3. Kiểm tra DB
        var isOwner = await _context.Repository<Course>()
            .AnyAsync(c => c.Id == courseId && c.InstructorId == userId);

        if (!isOwner)
        {
            // Trả về 403 ngay lập tức nếu không phải chủ sở hữu
            context.Result = new ForbidResult();
            return;
        }

        // Nếu ổn, cho phép đi tiếp vào Controller
        await next();
    }
}