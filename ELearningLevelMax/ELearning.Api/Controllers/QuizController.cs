using ELearning.Application.Features.Quiz;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class QuizController : ControllerBase
{
    private readonly IMediator _mediator;

    public QuizController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    // [Authorize(Roles = "Instructor,Admin")] // Mở comment nếu bác muốn phân quyền chặt chẽ
    public async Task<IActionResult> CreateQuiz([FromBody] CreateQuizCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess ? Ok(result) : BadRequest(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetQuiz(long id)
    {
        var result = await _mediator.Send(new GetQuizQuery(id));
        return result.IsSuccess ? Ok(result) : NotFound(result);
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateQuiz(long id, [FromBody] UpdateQuizCommand command)
    {
        if (id != command.QuizId) return BadRequest("ID không khớp.");
        var result = await _mediator.Send(command);
        return result.IsSuccess ? Ok(result) : BadRequest(result);
    }

    [HttpPost("submit")]
    public async Task<IActionResult> SubmitQuiz([FromBody] SubmitQuizCommand command)
    {
        var result = await _mediator.Send(command);
        return result.IsSuccess ? Ok(result) : BadRequest(result);
    }
}



