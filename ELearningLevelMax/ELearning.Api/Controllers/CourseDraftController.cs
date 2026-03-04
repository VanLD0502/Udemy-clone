

using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Features.Courses.Commands.SubmitCourseDraft;
using ELearning.Application.Features.Courses.Commands.UpdateCourseCurriculum;
using ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;
using ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;
using ELearning.Application.Features.Courses.Queries.GetCourseDraft;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/course-drafts")]
[Authorize]
public class CourseDraftController : ControllerBase
{
    private readonly IMediator _mediator;

    public CourseDraftController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("{courseDraftId}/submit")]
    public async Task<IActionResult> SubmitCourseDraft(Guid courseDraftId)
    {
        var command = new SubmitCourseDraftCommand(courseDraftId);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

    [HttpPut("{courseId}/draft/pricing")]
    public async Task<IActionResult> UpdateDraftPricing(Guid courseId, [FromForm] CoursePricingDto dto)
    {
        var command = new UpdateCoursePricingCommand(dto, courseId);
        var result = await _mediator.Send(command);

        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

    [HttpGet("{courseId}/draft")]
    public async Task<IActionResult> GetDraftCourse(Guid courseId)
    {
        var query = new GetDraftCourseQuery(courseId);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPut("{courseId}/draft/basic-info")]
    public async Task<IActionResult> UpdateDraftBasicInfo(Guid courseId, [FromForm] CourseBasicInfoRequest dto)
    {
        var command = new UpdateDraftBasicInfoCommand(courseId, dto);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

    [HttpPut("{courseId}/draft/curriculum")]
    public async Task<IActionResult> UpdateDraftCurriculum(Guid courseId, [FromBody] List<SectionDto> request)
    {
        var command = new UpdateCourseCurriculumCommand(courseId, request);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(request);
        return BadRequest(result.Message);
    }
}