using ELearning.Application.Features.Currency.Commands.AddCurrency;
using ELearning.Application.Features.Currency.Commands.AddPriceTier;
using ELearning.Application.Features.Currency.Queries.GetAllValidCurrenciesQuery;
using ELearning.Application.Features.Currency.Queries.GetPriceTiersQuery;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class CurrencyController : ControllerBase
{
    private readonly IMediator _mediator;

    public CurrencyController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllCurrencies()
    {
        var currencies = await _mediator.Send(new GetAllValidCurrenciesQuery());
        return Ok(currencies);
    }

    [HttpGet("priceTiers")]
    public async Task<IActionResult> GetAllPriceTiers()
    {
        var priceTiers = await _mediator.Send(new GetPriceTiersQuery());
        return Ok(priceTiers);
    }

    [HttpPost("priceTiers")]
    public async Task<IActionResult> AddPriceTier([FromBody] AddPriceTierCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

    [HttpPost]
    public async Task<IActionResult> AddCurrency([FromBody] AddCurrencyCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

}