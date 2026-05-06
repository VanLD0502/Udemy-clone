using ELearning.Application.Features.Discussions.Commands.CreateDiscussion;
using ELearning.Application.Features.Discussions.Commands.ToggleFollow;
using ELearning.Application.Features.Discussions.Commands.ToggleUpvote;
using ELearning.Application.Features.Discussions.Queries.GetDiscussions;
using ELearning.Application.Features.Discussions.Queries.GetDiscussionDetail;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/courses")]
[Authorize]
public class CourseDiscussionsController : ControllerBase
{
    private readonly IMediator _mediator;

    public CourseDiscussionsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{courseId}/discussions")]
    public async Task<IActionResult> GetDiscussions(long courseId, [FromQuery] GetDiscussionsQuery query)
    {
        query.CourseId = courseId;
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("{courseId}/discussions/{id}")]
    public async Task<IActionResult> GetDiscussionDetail(long courseId, long id)
    {
        var result = await _mediator.Send(new GetDiscussionDetailQuery { CourseId = courseId, DiscussionId = id });
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{courseId}/lectures/{lectureId}/discussions")]
    public async Task<IActionResult> CreateLectureDiscussion(long courseId, long lectureId, [FromBody] CreateDiscussionCommand command)
    {
        command.CourseId = courseId;
        command.LectureId = lectureId;
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{courseId}/discussions")]
    public async Task<IActionResult> CreateCourseDiscussion(long courseId, [FromBody] CreateDiscussionCommand command)
    {
        command.CourseId = courseId;
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{courseId}/discussions/{id}/upvote")]
    public async Task<IActionResult> ToggleUpvote(long courseId, long id)
    {
        // courseId is used for route consistency and could be used for extra validation in the handler if needed
        var result = await _mediator.Send(new ToggleUpvoteCommand { DiscussionId = id });
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{courseId}/discussions/{id}/follow")]
    public async Task<IActionResult> ToggleFollow(long courseId, long id)
    {
        var result = await _mediator.Send(new ToggleFollowCommand { DiscussionId = id });
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }
}
