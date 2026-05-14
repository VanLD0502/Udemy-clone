using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Api.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/admin/revenue")]
public class AdminRevenueController : ControllerBase
{
    private readonly IMediator _mediator;

    public AdminRevenueController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("overview")]
    public async Task<IActionResult> GetPlatformRevenueOverview([FromQuery] int days = 30)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Admin.Revenue.GetAdminPlatformRevenueOverviewQuery(days));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("payout-requests")]
    public async Task<IActionResult> GetPayoutRequests([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Admin.Payouts.GetAdminPayoutRequestsQuery(page, pageSize));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("payout-requests/{id}/approve")]
    public async Task<IActionResult> ApprovePayout(long id, [FromBody] string? note)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Admin.Payouts.ApprovePayoutCommand(id, note));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("payout-requests/{id}/reject")]
    public async Task<IActionResult> RejectPayout(long id, [FromBody] string? reason)
    {
        var result = await _mediator.Send(new ELearning.Application.Features.Admin.Payouts.RejectPayoutCommand(id, reason));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }
}
