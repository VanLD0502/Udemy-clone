using ELearning.Application.Features.Chapters.Commands;
using ELearning.Application.Features.Curriculum.Commands.UpdateCurriculum;
using ELearning.Application.Features.Curriculum.Queries.GetCurriculum;
using ELearning.Application.Features.Lectures.Commands.AddNewLecture;
using ELearning.Application.Features.Lectures.Commands.AssignAssetToLecture;
using ELearning.Application.Features.Lectures.Commands.RemoveAssetFromLecture;
using ELearning.Application.Features.Chapters.DTOs;
using ELearning.Application.Features.Lectures.DTOs;
using ELearning.Application.Features.Curriculum.DTOs;
using ELearning.Application.Features.Courses.Commands.ScheduleCurriculumUpdate;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/courses")]
[Authorize]
public class CourseCurriculumController : ControllerBase
{
    private readonly IMediator _mediator;

    public CourseCurriculumController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("{CourseId}/chapters")]
    public async Task<IActionResult> AddChapter(long CourseId, [FromBody] AddNewChapterRequest request)
    {
        var command = new AddNewChapterCommand(CourseId, request.Title);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPost("{CourseId}/lectures")]
    public async Task<IActionResult> AddLecture(long CourseId, [FromBody] AddNewLectureRequest request)
    {
        var command = new AddNewLectureCommand(CourseId, request.Title);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpGet("{CourseId}/curriculum-items")]
    public async Task<IActionResult> GetInstructorCurriculumItems(long CourseId)
    {
        var query = new GetCurriculumQuery(CourseId);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPut("{CourseId}/instructor-curriculum-items")]
    public async Task<IActionResult> UpdateInstructorCurriculumItems(long CourseId, [FromBody] List<CurriculumItemRequest> curriculumItems)
    {
        var command = new UpdateCurriculumCommand(CourseId, curriculumItems);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPost("{CourseId}/lectures/{LectureId}/assign-asset/{AssetId}")]
    public async Task<IActionResult> AssignAssetToLecture(long AssetId, long LectureId, long CourseId)
    {
        var command = new AssignAssetToLectureCommand(CourseId, LectureId, AssetId);
        var result = await _mediator.Send(command);
        if (!result.IsSuccess)
            return BadRequest(result.Message);
        return Ok(result.Data);
    }

    [HttpDelete("{CourseId}/lectures/{LectureId}/remove-asset/{AssetId}")]
    public async Task<IActionResult> RemoveAssetFromLecture(long AssetId, long LectureId, long CourseId)
    {
        var command = new RemoveAssetFromLectureCommand(CourseId, LectureId, AssetId);
        var result = await _mediator.Send(command);
        if (!result.IsSuccess)
            return BadRequest(result.Message);
        return Ok(result.Data);
    }

    [HttpPost("{courseId}/schedule-curriculum-update")]
    public async Task<IActionResult> ScheduleCurriculumUpdate(long courseId, [FromBody] DateTime startTime)
    {
        var result = await _mediator.Send(new ScheduleCurriculumUpdateCommand(courseId, startTime));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }
}
