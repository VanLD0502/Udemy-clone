using ELearning.Application.Features.ExchangeRates.Queries.GetLatestRates;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ExchangeRateController : ControllerBase
{
    private readonly IMediator _mediator;

    public ExchangeRateController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("latest")]
    public async Task<IActionResult> GetLatestRates()
    {
        var result = await _mediator.Send(new GetLatestRatesQuery());
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }
}
