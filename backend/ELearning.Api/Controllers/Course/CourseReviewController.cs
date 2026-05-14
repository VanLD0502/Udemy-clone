using ELearning.Application.Features.Courses.Commands.ApproveCourse;
using ELearning.Application.Features.Courses.Commands.CancelSubmission;
using ELearning.Application.Features.Courses.Commands.RejectCourse;
using ELearning.Application.Features.Courses.Commands.RequestReviewAuthorization;
using ELearning.Application.Features.Courses.Commands.RespondToReviewAuthorization;
using ELearning.Application.Features.Courses.Commands.StartReviewSession;
using ELearning.Application.Features.Courses.Commands.SubmitForReview;
using ELearning.Application.Features.Courses.Queries.GetAdminCourseReviewDetail;
using ELearning.Application.Features.Courses.Queries.GetCourseReviewSession;
using ELearning.Application.Features.Admin.DTOs;
using ELearning.Application.Features.Courses.DTOs;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/courses")]
[Authorize]
public class CourseReviewController : ControllerBase
{
    private readonly IMediator _mediator;

    public CourseReviewController(IMediator mediator)
    {
        _mediator = mediator;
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
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ApproveCourse(long CourseId)
    {
        var result = await _mediator.Send(new AppceptCourseCommand(CourseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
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
}
