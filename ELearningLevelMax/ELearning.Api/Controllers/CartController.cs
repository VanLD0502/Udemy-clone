using ELearning.Application.Features.Carts.Queries;


using ELearning.Application.Features.Carts.Commands.AddToCart;
using ELearning.Application.Features.Carts.Commands.RemoveFromCart;
using ELearning.Application.Features.Carts.Commands.ToggleSelection;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using ELearning.Application.Features.Carts.Queries.GetCartList;

[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    private readonly IMediator _mediator;

    public CartController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveFromCart(long id)
    {
        var result = await _mediator.Send(new RemoveFromCartCommand(id));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("toggle-selection")]
    public async Task<IActionResult> ToggleSelection([FromBody] ToggleSelectionCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var result = await _mediator.Send(new GetCartListQuery());
        if (result.IsSuccess)
            return Ok(result.Data);
        return Ok();
    }
}




