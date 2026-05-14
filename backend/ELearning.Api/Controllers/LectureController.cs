using ELearning.Application.Features.Lectures.Commands.UpdateLectureProgress;
using ELearning.Application.Features.Lectures.Commands.MarkLectureComplete;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/lectures")]
[Authorize]
public class LectureController : ControllerBase
{
    private readonly IMediator _mediator;

    public LectureController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // ─── Progress Tracking ──────────────────────────────────

    [HttpPut("{lectureId}/progress")]
    public async Task<IActionResult> UpdateLectureProgress(long lectureId, [FromBody] UpdateLectureProgressCommand command)
    {
        if (lectureId != command.LectureId)
            return BadRequest("LectureId mismatch");

        var result = await _mediator.Send(command);

        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("{lectureId}/complete")]
    public async Task<IActionResult> MarkLectureComplete(long lectureId)
    {
        var result = await _mediator.Send(new MarkLectureCompleteCommand(lectureId));

        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }
}
