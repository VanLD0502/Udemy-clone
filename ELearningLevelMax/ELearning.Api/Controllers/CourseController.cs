using System.Security.Claims;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;
using ELearning.Application.Features.Courses.Commands.CreateCourse;
using ELearning.Application.Features.Courses.Commands.UpdateCourseCurriculum;
using ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;
using ELearning.Application.Features.Courses.Queries.GetCourseDraft;
using ELearning.Infrastructure.Context;
using ELearning.Infrastructure.Services;
using ELearning.Services;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.VisualBasic;
using ELearning.Application.Features.Courses.Commands.SubmitCourseDraft;
using ELearning.Application.Features.Courses.Queries.GetCourses;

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
    public async Task<IActionResult> GetInstructorCourses([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var query = new GetCoursesQuery(page, pageSize);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

};