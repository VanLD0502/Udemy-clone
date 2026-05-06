using ELearning.Application.Features.Coupons.Commands.ApplyCoupon;
using ELearning.Application.Features.Coupons.Commands.CreateCoupon;
using ELearning.Application.Features.Coupons.Queries.GetAllInstructorCoupons;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;


[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CouponController : ControllerBase
{
    private readonly IMediator _mediator;

    public CouponController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("instructor")]
    public async Task<ActionResult> GetInstructorCoupons([FromQuery] long courseId)
    {
        var query = new GetAllInstructorCouponsQuery(courseId);
        var result = await _mediator.Send(query);
        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return BadRequest(result.Message);
    }

    [HttpPost]
    public async Task<ActionResult> CreateCoupon([FromQuery] long courseId, [FromForm] CreateCouponRequest request, [FromForm] CouponType type)
    {
        var command = new CreateCouponCommand(courseId, request, type);
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return BadRequest(result.Message);
    }

    [HttpPost("apply")]
    [AllowAnonymous]
    public async Task<ActionResult> ApplyCoupon([FromBody] ApplyCouponCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }
        return BadRequest(result.Message);
    }
}

