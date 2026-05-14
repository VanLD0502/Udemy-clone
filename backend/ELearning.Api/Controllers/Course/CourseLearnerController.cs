using ELearning.Application.Features.Courses.Queries.GetPublishedCourses;
using ELearning.Application.Features.Courses.Queries.GetLandingPageData;
using ELearning.Application.Features.Courses.Queries.GetMoreSectionCourses;
using ELearning.Application.Features.Courses.Queries.GetCourseBySlug;
using ELearning.Application.Features.Courses.Queries.GetCourseProgress;
using ELearning.Application.Features.Courses.Commands.UpsertStudentReview;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/courses")]
[Authorize]
public class CourseLearnerController : ControllerBase
{
    private readonly IMediator _mediator;

    public CourseLearnerController(IMediator mediator)
    {
        _mediator = mediator;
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

    [HttpGet("landing")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLandingPageData([FromQuery] GetLandingPageDataQuery query)
    {
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("landing/more")]
    [AllowAnonymous]
    public async Task<IActionResult> GetMoreSectionCourses([FromQuery] GetMoreSectionCoursesQuery query)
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

    [HttpGet("{courseId}/reviews")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCourseReviews(
        long courseId, 
        [FromQuery] DateTime? cursor = null, 
        [FromQuery] int pageSize = 10,
        [FromQuery] int? rating = null)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Courses.Queries.GetCourseReviews.GetCourseReviewsQuery(
            courseId, 
            cursor, 
            pageSize, 
            rating));
            
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{courseId}/reviews")]
    public async Task<IActionResult> UpsertStudentReview(long courseId, [FromBody] UpsertStudentReviewCommand command)
    {
        if (courseId != command.CourseId) return BadRequest("CourseId mismatch");
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{courseId}/progress")]
    public async Task<IActionResult> GetCourseProgress(long courseId)
    {
        var result = await _mediator.Send(new GetCourseProgressQuery(courseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{courseId}/certificate")]
    public async Task<IActionResult> GetCertificate(long courseId)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Courses.Queries.GetCertificate.GetCertificateQuery(courseId));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("certificate/{certificateNumber}/download")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadCertificate(string certificateNumber)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Courses.Queries.GetCertificateDownload.GetCertificateDownloadQuery(certificateNumber));
        if (result.IsSuccess)
            return Ok(new { DownloadUrl = result.Data });
        return BadRequest(result.Message);
    }
}
