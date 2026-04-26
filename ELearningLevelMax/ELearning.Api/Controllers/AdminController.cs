using ELearning.Application.Features.Admin.Permissions;
using ELearning.Application.Features.Admin.Roles;
using ELearning.Application.Common.Security;
using ELearning.Infrastructure.Security;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ELearning.Domain.Enums;
using ELearning.Application.Features.Admin.Courses.GetAdminCourseApprovals;
using ELearning.Application.Features.Admin.Courses.GetAdminCourseReviewings;
using ELearning.Application.Features.Courses.Commands.UpdateAdminReviewFeedback;
using ELearning.Application.Features.Admin.Categories;

namespace ELearning.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")] // Phải đăng nhập mới vào được AdminController
public class AdminController : ControllerBase
{
    private readonly IMediator _mediator;

    public AdminController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // --- CATEGORY MANAGEMENT ---

    [HttpGet("categories")]
    [HasPermission(Permissions.Categories.View)]
    public async Task<IActionResult> GetCategories([FromQuery] int page = 1, [FromQuery] int pageSize = 8, [FromQuery] bool? isActive = null, [FromQuery] string? searchTerm = null)
    {
        var result = await _mediator.Send(new GetAdminCategoriesQuery(page, pageSize, isActive, searchTerm));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("categories")]
    [HasPermission(Permissions.Categories.Manage)]
    public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPut("categories/{id}")]
    [HasPermission(Permissions.Categories.Manage)]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpdateCategoryCommand command)
    {
        if (id != command.Id) return BadRequest("ID không khớp");
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("categories/{id}/accept")]
    [HasPermission(Permissions.Categories.Manage)]
    public async Task<IActionResult> AcceptCategory(int id)
    {
        var result = await _mediator.Send(new AcceptCategoryCommand(id));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpDelete("categories/{id}/remove")]
    [HasPermission(Permissions.Categories.Manage)]
    public async Task<IActionResult> RemoveCategory(int id)
    {
        var result = await _mediator.Send(new RemoveCategoryCommand(id));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    // --- EXISTING METHODS ---

    [HttpGet("roles")]
    [HasPermission(Permissions.Roles.View)]
    public async Task<IActionResult> GetRoles()
    {
        var result = await _mediator.Send(new GetRolesQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("roles")]
    [HasPermission(Permissions.Roles.Manage)]
    public async Task<IActionResult> CreateRole([FromBody] string roleName)
    {
        var result = await _mediator.Send(new CreateRoleCommand(roleName));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("permissions")]
    [HasPermission(Permissions.Roles.View)]
    public async Task<IActionResult> GetSystemPermissions()
    {
        var result = await _mediator.Send(new GetSystemPermissionsQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("roles/{roleId}/permissions")]
    [HasPermission(Permissions.Roles.View)]
    public async Task<IActionResult> GetRolePermissions(long roleId)
    {
        var result = await _mediator.Send(new GetPermissionsByRoleQuery(roleId));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPut("roles/{roleId}/permissions")]
    [HasPermission(Permissions.Roles.Manage)]
    public async Task<IActionResult> UpdateRolePermissions(long roleId, [FromBody] List<string> permissions)
    {
        var result = await _mediator.Send(new UpdateRolePermissionsCommand(roleId, permissions));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("users/{userId}/roles")]
    [HasPermission(Permissions.Users.Manage)]
    public async Task<IActionResult> AssignUserRole(long userId, [FromBody] string roleName)
    {
        var result = await _mediator.Send(new AssignUserRoleCommand(userId, roleName));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("courses")]
    [HasPermission(Permissions.Courses.View)]
    public async Task<IActionResult> GetCourses([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] CourseStatus? status = null, [FromQuery] string? searchTerm = null)
    {
        var result = await _mediator.Send(new GetAdminCourseApprovalsQuery(page, pageSize, status, searchTerm));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("courses/reviewing")]
    [HasPermission(Permissions.Courses.View)]
    public async Task<IActionResult> GetReviewingCourses([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] ReviewStatus? status = null, [FromQuery] string? searchTerm = null)
    {
        var result = await _mediator.Send(new GetAdminCourseReviewingQuery(page, pageSize, status, searchTerm));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPut("courses/{courseId}/review-feedback")]
    // [HasPermission(Permissions.Courses.Manage)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateReviewFeedback(long courseId, [FromBody] string feedbackJson)
    {
        var result = await _mediator.Send(new UpdateAdminReviewFeedbackCommand(courseId, feedbackJson));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }
}