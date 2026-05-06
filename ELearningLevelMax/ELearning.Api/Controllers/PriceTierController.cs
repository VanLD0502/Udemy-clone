using ELearning.Application.Features.Currencies.Queries.PriceTiers;
using ELearning.Application.Features.Currencies.Commands.AddCurrency;
using ELearning.Application.Features.Currencies.Commands.AddPriceTier;
using ELearning.Application.Features.Currencies.Queries.GetAllValidCurrenciesQuery;
using ELearning.Application.Features.Currencies.Queries.GetAllPrice;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/[controller]s")]
[Authorize]
public class PriceTierController : ControllerBase
{
    private readonly IMediator _mediator;

    public PriceTierController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllCurrencies()
    {
        var currencies = await _mediator.Send(new GetAllValidCurrenciesQuery());
        return Ok(currencies);
    }

    [HttpGet]
    public async Task<IActionResult> GetAllPriceTiers()
    {
        var result = await _mediator.Send(new GetPriceTiersQuery());

        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("price-all")]
    public async Task<IActionResult> GetAllPrices()
    {
        var result = await _mediator.Send(new GetAllPricesQuery());

        if (result.IsSuccess)
            return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("currency")]
    public async Task<IActionResult> AddCurrency([FromBody] AddCurrencyCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
            return Ok(result.Message);
        return BadRequest(result.Message);
    }

}


