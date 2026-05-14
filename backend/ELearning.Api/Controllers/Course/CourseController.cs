using ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;
using ELearning.Application.Features.Courses.Commands.UpdateCourseIntendedLearners;
using ELearning.Application.Features.Courses.Commands.ScheduleCurriculumUpdate;
using ELearning.Application.Features.Courses.Queries.GetCourseHander;
using ELearning.Application.Features.Courses.Queries.GetCourseList;
using ELearning.Application.Features.Courses.Queries.GetCourseValidation;
using ELearning.Application.Features.Courses.Queries.GetManageMenu;
using ELearning.Application.Features.Courses.Commands.CreateCourse;
using ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;
using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Common.Helper;
using ELearning.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/courses")]
[Authorize]
public class CourseController : ControllerBase
{
    private readonly IMediator _mediator;

    public CourseController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<IActionResult> CreateCourse(CreateCourseCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

    [HttpGet("instructor")]
    public async Task<IActionResult> GetInstructorCourses([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] CourseStatus? status = null, [FromQuery] string? searchTerm = null)
    {
        var query = new GetCourseListQuery(page, pageSize, status, searchTerm);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCourse(long CourseId)
    {
        var queryParams = Request.Query.ToDictionary(q => q.Key, q => q.Value.ToString());
        var fieldsets = FieldsetParser.Parse(queryParams, "course");

        var query = new GetCourseQuery(CourseId, fieldsets);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPatch("{CourseId}/basic-info")]
    public async Task<IActionResult> UpdateCourseBasicInfo(long CourseId, [FromBody] CourseBasicInfoRequest request)
    {
        var query = new UpdateCourseBasicInfoCommand(CourseId, request);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPatch("{CourseId}/pricing")]
    public async Task<IActionResult> UpdateCoursePricing(long CourseId, [FromBody] CoursePricingDto request)
    {
        var result = await _mediator.Send(new UpdateCoursePricingCommand(request, CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("{CourseId}/intended-learners")]
    public async Task<IActionResult> UpdateCourseIntendedLearners(long CourseId, [FromBody] CourseIntendedLearnersRequest request)
    {
        var result = await _mediator.Send(new UpdateCourseIntendedLearnersCommand(CourseId, request));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}/manage-menu")]
    public async Task<IActionResult> GetManageMenu(long CourseId)
    {
        var result = await _mediator.Send(new GetManageMenuQuery(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}/validation")]
    public async Task<IActionResult> GetCourseValidation(long CourseId)
    {
        var result = await _mediator.Send(new GetCourseValidationQuery(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }
}
