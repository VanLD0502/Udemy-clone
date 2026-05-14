using ELearning.Application.Features.Instructors.Commands.AddPaymentMethod;
using ELearning.Application.Features.Instructors.Commands.SetDefaultPaymentMethod;
using ELearning.Application.Features.Instructors.Queries.GetInstructorProfile;
using ELearning.Application.Features.Instructors.Queries.GetInstructorReadiness;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[Authorize(Roles = "Instructor,Admin")]
[ApiController]
[Route("api/[controller]")]
public class InstructorsController : ControllerBase
{
    private readonly IMediator _mediator;

    public InstructorsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{id}/profile")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProfile(long id)
    {
        var result = await _mediator.Send(new GetInstructorProfileQuery(id));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("readiness")]
    public async Task<IActionResult> GetReadiness()
    {
        var result = await _mediator.Send(new GetInstructorReadinessQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("payment-methods")]
    public async Task<IActionResult> AddPaymentMethod([FromBody] AddPaymentMethodCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("payment-methods/{id}/default")]
    public async Task<IActionResult> SetDefault(long id)
    {
        var result = await _mediator.Send(new SetDefaultPaymentMethodCommand(id));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    // --- REVENUE & STATISTICS ---

    [HttpGet("statistics/overview")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> GetStatisticsOverview()
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Instructors.Queries.GetStatisticsOverview.GetStatisticsOverviewQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("statistics/revenue-analytics")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> GetRevenueAnalytics([FromQuery] int days = 30)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Instructors.Queries.GetRevenueAnalytics.GetRevenueAnalyticsQuery(days));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    // --- PAYOUTS ---

    [HttpGet("payouts/eligibility")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> CheckPayoutEligibility()
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Instructors.Queries.CheckPayoutEligibility.CheckPayoutEligibilityQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("payouts")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> RequestPayout([FromBody] ELearning.Application.Features.Instructors.Commands.RequestPayout.RequestPayoutCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("payouts/history")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> GetPayoutHistory()
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Instructors.Queries.GetPayoutHistory.GetPayoutHistoryQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("payouts/payment-methods")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> GetPaymentMethods()
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Instructors.Queries.GetPaymentMethods.GetPaymentMethodsQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }
}



