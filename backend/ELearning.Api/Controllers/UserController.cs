using ELearning.Application.Features.Users.Queries.FetchMe;
using ELearning.Application.Features.Users.Queries.GetProfile;
using ELearning.Application.Features.Users.Commands.UpdateProfile;
using ELearning.Application.Features.Users.Commands.UploadAvatar;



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

}




