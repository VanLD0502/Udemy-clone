

using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Features.Courses.Commands.AddNewLesson;
using ELearning.Application.Features.Courses.Commands.AddNewSession;
using ELearning.Application.Features.Courses.Commands.SubmitCourseDraft;
using ELearning.Application.Features.Courses.Commands.UpdateCourseCurriculum;
using ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;
using ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;
using ELearning.Application.Features.Courses.Queries.GetCourseDraft;
using ELearning.Application.Features.Courses.Queries.GetCurriculumItems;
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

    [HttpPut("{courseDraftId}/pricing")]
    public async Task<IActionResult> UpdateDraftPricing(Guid courseDraftId, [FromForm] CoursePricingDto dto)
    {
        var command = new UpdateCoursePricingCommand(dto, courseDraftId);
        var result = await _mediator.Send(command);

        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}")]
    public async Task<IActionResult> GetDraftCourse(Guid CourseId, [FromQuery] Dictionary<string, string> Fields)
    {
        var query = new GetDraftCourseQuery(CourseId, Fields);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPut("{CourseId}/basic-info")]
    public async Task<IActionResult> UpdateDraftBasicInfo(Guid CourseId, [FromBody] CourseBasicInfoRequest dto)
    {

        var command = new UpdateDraftBasicInfoCommand(CourseId, dto);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPut("{CourseId}/curriculum")]
    public async Task<IActionResult> UpdateDraftCurriculum(Guid CourseId, [FromBody] List<SectionDto> request)
    {
        var command = new UpdateCourseCurriculumCommand(CourseId, request);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{CourseId}/curriculum/sections")]
    public async Task<IActionResult> AddSection(Guid CourseId, [FromBody] AddSectionRequest request)
    {
        var command = new AddNewSessionCommand(CourseId, request.Title);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{CourseId}/curriculum/lessons")]
    public async Task<IActionResult> AddLesson(Guid CourseId, [FromBody] AddLessonRequest request)
    {
        var command = new AddNewLessonCommand(CourseId, request.Title);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}/curriculum")]
    public async Task<IActionResult> GetCurriculum(Guid CourseId)
    {
        var query = new GetCurriculumQuery(CourseId);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

}

public class AddSectionRequest
{
    public string Title { get; set; } = null!;
}

public class AddLessonRequest
{
    public string Title { get; set; } = null!;
    // public Guid SectionId { get; set; }
}
