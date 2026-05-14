using ELearning.Application.Features.Admin.Campaigns.Queries.GetBanners;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/banners")]
public class BannerController : ControllerBase
{
    private readonly IMediator _mediator;

    public BannerController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetActiveBanners()
    {
        var result = await _mediator.Send(new GetBannersQuery());
        return StatusCode(result.Status, result.IsSuccess ? result.Data : result.Message);
    }
}
