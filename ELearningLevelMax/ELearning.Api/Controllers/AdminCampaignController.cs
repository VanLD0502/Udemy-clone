using ELearning.Application.Features.Admin.Campaigns.Commands.CreateBanner;
using ELearning.Application.Features.Admin.Campaigns.Commands.CreateGlobalCampaign;
using ELearning.Application.Features.Admin.Campaigns.Commands.UpdateBanner;
using ELearning.Application.Features.Admin.Campaigns.Commands.DeleteBanner;
using ELearning.Application.Features.Admin.Campaigns.Commands.UpdateGlobalCampaign;
using ELearning.Application.Features.Admin.Campaigns.Queries.GetGlobalCampaigns;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/admin/campaigns")]
[Authorize(Roles = "Admin")]
public class AdminCampaignController : ControllerBase
{
    private readonly IMediator _mediator;

    public AdminCampaignController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // --- BANNERS ---

    [HttpPost("banner")]
    public async Task<IActionResult> CreateBanner([FromBody] CreateBannerRequest request)
    {
        var result = await _mediator.Send(new CreateBannerCommand(request));
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }

    [HttpPut("banner/{id}")]
    public async Task<IActionResult> UpdateBanner(long id, [FromBody] UpdateBannerRequest request)
    {
        request.Id = id;
        var result = await _mediator.Send(new UpdateBannerCommand(request));
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }

    [HttpDelete("banner/{id}")]
    public async Task<IActionResult> DeleteBanner(long id)
    {
        var result = await _mediator.Send(new DeleteBannerCommand(id));
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }

    // --- GLOBAL CAMPAIGNS ---

    [HttpGet("global")]
    public async Task<IActionResult> GetGlobalCampaigns()
    {
        var result = await _mediator.Send(new GetGlobalCampaignsQuery());
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }

    [HttpPost("global-campaign")]
    public async Task<IActionResult> CreateGlobalCampaign([FromBody] CreateGlobalCampaignRequest request)
    {
        var result = await _mediator.Send(new CreateGlobalCampaignCommand(request));
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }

    [HttpPut("global/{id}")]
    public async Task<IActionResult> UpdateGlobalCampaign(long id, [FromBody] UpdateGlobalCampaignRequest request)
    {
        request.BannerId = id;
        var result = await _mediator.Send(new UpdateGlobalCampaignCommand(request));
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }
}
