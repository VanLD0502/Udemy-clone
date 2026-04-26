using ELearning.Application.Features.Topics.Queries.GetTopics;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/topics")]
public class TopicController : ControllerBase
{
    private readonly IMediator _mediator;

    public TopicController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetTopics([FromQuery] string? q)
    {
        var result = await _mediator.Send(new GetTopicsQuery(q));
        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }
}
