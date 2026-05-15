using ELearning.Application.Features.Users.Queries.FetchMe;
using ELearning.Application.Features.Users.Queries.GetProfile;
using ELearning.Application.Features.Users.Commands.UpdateProfile;
using ELearning.Application.Features.Users.Commands.UploadAvatar;
using ELearning.Application.Features.Instructors.Commands.AddPaymentMethod;
using ELearning.Application.Features.Instructors.Commands.SetDefaultPaymentMethod;
using ELearning.Application.Features.Instructors.Queries.GetInstructorProfile;
using ELearning.Application.Features.Instructors.Queries.GetInstructorReadiness;
using ELearning.Application.Features.Instructors.Queries.GetStatisticsOverview;
using ELearning.Application.Features.Instructors.Queries.GetRevenueAnalytics;
using ELearning.Application.Features.Instructors.Queries.CheckPayoutEligibility;
using ELearning.Application.Features.Instructors.Commands.RequestPayout;
using ELearning.Application.Features.Instructors.Queries.GetPayoutHistory;
using ELearning.Application.Features.Instructors.Queries.GetPaymentMethods;
using ELearning.Application.Features.Instructors.Queries.GetCoursePerformance;



using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UserController : ControllerBase
{
    private readonly IMediator _mediator;

    public UserController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var result = await _mediator.Send(new GetUserProfileQuery());

        if (!result.IsSuccess)
        {
            return NotFound(result.Message);
        }

        return Ok(result.Data);
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileCommand request)
    {
        var result = await _mediator.Send(request);

        if (!result.IsSuccess)
        {
            return StatusCode(result.Status, result.Message);
        }

        return Ok(result.Message);
    }

    [HttpPatch("avatar")]
    public async Task<IActionResult> UploadAvatar([FromBody] UploadAvatarCommand request)
    {
        var result = await _mediator.Send(request);

        if (!result.IsSuccess)
        {
            return StatusCode(result.Status, result.Message);
        }

        return Ok(result.Data);
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var result = await _mediator.Send(new FetchMeQuery());

        if (!result.IsSuccess)
        {
            return StatusCode(result.Status, result.Message);
        }

        return Ok(result.Data);
    }

    // --- INSTRUCTOR FEATURES (MERGED INTO USER) ---

    [HttpGet("{id}/public-profile")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicProfile(long id)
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

    [HttpPost("payouts/payment-methods")]
    public async Task<IActionResult> AddPaymentMethod([FromBody] AddPaymentMethodCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPatch("payouts/payment-methods/{id}/default")]
    public async Task<IActionResult> SetDefault(long id)
    {
        var result = await _mediator.Send(new SetDefaultPaymentMethodCommand(id));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("statistics/overview")]
    public async Task<IActionResult> GetStatisticsOverview()
    {
        var result = await _mediator.Send(new GetStatisticsOverviewQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("statistics/revenue-analytics")]
    public async Task<IActionResult> GetRevenueAnalytics([FromQuery] int days = 30)
    {
        var result = await _mediator.Send(new GetRevenueAnalyticsQuery(days));
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("payouts/eligibility")]
    public async Task<IActionResult> CheckPayoutEligibility()
    {
        var result = await _mediator.Send(new CheckPayoutEligibilityQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpPost("payouts")]
    public async Task<IActionResult> RequestPayout([FromBody] RequestPayoutCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("payouts/history")]
    public async Task<IActionResult> GetPayoutHistory()
    {
        var result = await _mediator.Send(new GetPayoutHistoryQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("payouts/payment-methods")]
    public async Task<IActionResult> GetPaymentMethods()
    {
        var result = await _mediator.Send(new GetPaymentMethodsQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

    [HttpGet("statistics/course-performance")]
    public async Task<IActionResult> GetCoursePerformance()
    {
        var result = await _mediator.Send(new GetCoursePerformanceQuery());
        if (result.IsSuccess) return Ok(result.Data);
        return BadRequest(result.Message);
    }

}




