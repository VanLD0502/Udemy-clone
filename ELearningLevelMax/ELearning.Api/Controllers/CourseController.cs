using ELearning.Application.Features.Courses.Commands.CreateCourse;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ELearning.Application.Features.Chapters.Commands;
using ELearning.Application.Features.Lectures.Commands.AddNewLecture;
using ELearning.Application.Features.Courses.Queries.GetCourse;
using ELearning.Application.Features.Courses.Queries.GetCourseList;
using ELearning.Application.DTOs.Course.Curriculum;
using ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;
using ELearning.Application.Features.Courses.Commands.ApproveCourse;
using ELearning.Application.Features.Courses.Commands.RejectCourse;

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
        var query = new GetCourseListQuery(page, pageSize);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}")]
    public async Task<IActionResult> GetCourse(long CourseId, [FromQuery] string fields = "")
    {
        var query = new GetCourseQuery(CourseId, fields);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPatch("{CourseId}/basic-info")]
    public async Task<IActionResult> UpdateCourseBasicInfo(long CourseId, [FromBody] CourseBasicInfoRequest request)
    {
        Console.WriteLine($"Received request to update course {CourseId} with title: {request.Title ?? "Title null"}, categoryId: {request.CategoryId ?? -1}, subCategoryId: {request.SubCategoryId ?? -1}, level: {request.Level}, description: {request.Description ?? "Description null"}, thumbnailKey: {request.ThumbnailKey}");
        var query = new UpdateCourseBasicInfoCommand(CourseId, request);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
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

    [HttpPatch("{CourseId}/publish")]
    public async Task<IActionResult> PublishCourse(long CourseId)
    {
        // Implementation for publishing course
        return Ok();
    }

    [HttpPatch("{CourseId}/pricing")]
    public async Task<IActionResult> UpdateCoursePricing(long CourseId, [FromBody] CoursePricingDto request)
    {
        var result = await _mediator.Send(new UpdateCoursePricingCommand(request, CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{CourseId}/manage-menu")]
    public async Task<IActionResult> GetManageMenu(long CourseId)
    {
        // Implementation for getting manage menu
        var result = await _mediator.Send(new GetManageMenuQuery(CourseId));

        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }


    [HttpPatch("{CourseId}/submit-for-review")]
    public async Task<IActionResult> SubmitCourseForReview(long CourseId)
    {
        var result = await _mediator.Send(new SubmitForReviewCommand(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }


    [HttpPatch("{CourseId}/approve")]
    public async Task<IActionResult> ApproveCourse(long CourseId)
    {
        var result = await _mediator.Send(new ApproveCourseCommand(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("{CourseId}/reject")]
    public async Task<IActionResult> RejectCourse(long CourseId)
    {
        var result = await _mediator.Send(new RejectCourseCommand(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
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
}

