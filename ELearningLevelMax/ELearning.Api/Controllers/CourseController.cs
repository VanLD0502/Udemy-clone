using ELearning.Application.Features.Courses.Commands.CreateCourse;
using ELearning.Domain.Enums;
using ELearning.Application.DTOs.Course;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ELearning.Application.Features.Chapters.Commands;
using ELearning.Application.Features.Lectures.Commands.AddNewLecture;
using ELearning.Application.Features.Courses.Queries.GetCourse;
using ELearning.Application.Features.Courses.Queries.GetCourseList;
using ELearning.Application.DTOs.Course.Curriculum;
using ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;
using ELearning.Application.Features.Courses.Commands.UpdateCourseIntendedLearners;
using ELearning.Application.Common;
using ELearning.Application.Common.Helper;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;
using ELearning.Application.Features.Courses.Commands.ApproveCourse;
using ELearning.Application.Features.Courses.Commands.RejectCourse;
using ELearning.Application.Lectures.Commands.RemoveAssetFromLecture;
using ELearning.Application.Features.Courses.Queries.GetCourseValidation;
using CloudinaryDotNet.Actions;
using ELearning.Application.Features.Courses.Queries.GetAdminCourseReviewDetail;
using ELearning.Application.Features.Courses.Queries.GetCourseReviewSession;
using ELearning.Application.Features.Courses.Commands.StartReviewSession;
using ELearning.Application.Features.Courses.Commands.RequestReviewAuthorization;
using ELearning.Application.Features.Courses.Commands.RespondToReviewAuthorization;
using ELearning.Application.Features.Courses.Commands.CancelSubmission;
using ELearning.Application.Features.Courses.Queries.GetPublishedCourses;
using ELearning.Application.Features.Courses.Queries.GetCourseBySlug;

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

    [HttpPatch("{CourseId}/cancel-submission")]
    public async Task<IActionResult> CancelCourseSubmission(long CourseId)
    {
        var result = await _mediator.Send(new CancelSubmissionCommand(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpGet("{CourseId}/validation")]
    public async Task<IActionResult> GetCourseValidation(long CourseId)
    {
        var result = await _mediator.Send(new GetCourseValidationQuery(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{courseId}/review-detail")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdminCourseReviewDetail(long courseId)
    {
        var result = await _mediator.Send(new GetAdminCourseReviewDetailQuery(courseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpGet("{courseId}/review-session")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetReviewSession(long courseId)
    {
        var result = await _mediator.Send(new GetCourseReviewSessionQuery(courseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPost("{courseId}/review-session/start")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> StartReviewSession(long courseId)
    {
        var result = await _mediator.Send(new StartReviewSessionCommand(courseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPost("{courseId}/review-session/request-authorization")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RequestReviewAuthorization(long courseId, [FromBody] RequestReviewAuthorizationDto request)
    {
        var result = await _mediator.Send(new RequestReviewAuthorizationCommand(courseId, request.Message));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }

    [HttpPost("{courseId}/review-session/respond-authorization")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RespondReviewAuthorization(long courseId, [FromBody] RespondToReviewAuthorizationDto request)
    {
        var result = await _mediator.Send(new RespondToReviewAuthorizationCommand(courseId, request.Accept));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }


    [HttpPatch("{CourseId}/approve")]
    public async Task<IActionResult> ApproveCourse(long CourseId)
    {
        var result = await _mediator.Send(new AppceptCourseCommand(CourseId));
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

    [HttpDelete("{CourseId}/lectures/{LectureId}/remove-asset/{AssetId}")]
    public async Task<IActionResult> RemoveAssetFromLecture(long AssetId, long LectureId, long CourseId)
    {
        var command = new RemoveAssetFromLectureCommand(CourseId, LectureId, AssetId);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPatch("{courseId}/accept")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AcceptCourse(long courseId)
    {
        var result = await _mediator.Send(new AppceptCourseCommand(courseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("{courseId}/reject")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RejectCourse(long courseId, [FromBody] RejectCourseRequest request)
    {
        var result = await _mediator.Send(new RejectCourseCommand(courseId, request.Feedback));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("published")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublishedCourses([FromQuery] GetPublishedCoursesQuery query)
    {
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("slug/{slug}")]
    
    [AllowAnonymous]
    public async Task<IActionResult> GetCourseBySlug(string slug)
    {
        var result = await _mediator.Send(new GetCourseBySlugQuery(slug));
        if (result.IsSuccess)
            return Ok(result.Data);
        return StatusCode(result.Status, result.Message);
    }
}
