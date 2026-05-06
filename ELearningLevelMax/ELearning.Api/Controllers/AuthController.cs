using ELearning.Application.Features.Auth.Commands.SendOtpForRegister;
// ...existing code...

using ELearning.Application.Features.Auth.Commands.GoogleLogin;
using ELearning.Application.Features.Auth.Commands.Login;
using ELearning.Application.Features.Auth.Commands.Logout;
using ELearning.Application.Features.Auth.Commands.RefreshAccessToken;
using ELearning.Application.Features.Auth.Commands.Register;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using ELearning.Application.Features.Auth.DTOs;

namespace ELearning.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuthController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("Login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
        var userAgent = Request.Headers["User-Agent"].ToString() ?? "Unknown";

        var result = await _mediator.Send(new LoginCommand(request.Username, request.Password, ipAddress, userAgent));

        if (!result.IsSuccess)
        {
            return Unauthorized(result.Message);
        }

        Response.Cookies.Append("refreshToken", result.Data!.RefreshToken, new CookieOptions
        {
            HttpOnly = true,
            Expires = result.Data!.RefreshTokenExpiresAt,
            Secure = false,
            SameSite = SameSiteMode.Lax,
        });

        return Ok(result.Data!.AccessToken);
    }

    [HttpPost("Register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
        var result = await _mediator.Send(
            new RegisterCommand(
                request.Email,
                request.Password,
                ipAddress,
                request.FullName,
                request.Otp));

        if (!result.IsSuccess)
        {
            return StatusCode(result.Status, result.Message);
        }
        return Ok(result);

    }

    [HttpPost("Logout")]
    public async Task<IActionResult> Logout()
    {
        var refreshToken = Request.Cookies["refreshToken"];
        if (string.IsNullOrEmpty(refreshToken))
            return BadRequest("Không tìm thấy refresh token");

        await _mediator.Send(new LogoutCommand(refreshToken));
        Response.Cookies.Delete("refreshToken");

        return Ok(new { message = "Đăng xuất thành công" });
    }

    [HttpPost("google-login")]
    public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
        var userAgent = Request.Headers["User-Agent"].ToString() ?? "Unknown";

        var result = await _mediator.Send(new GoogleLoginCommand(request.IdToken, ipAddress, userAgent));

        Response.Cookies.Append("refreshToken", result.Data!.RefreshToken, new CookieOptions
        {
            HttpOnly = true,
            Expires = result.Data!.RefreshTokenExpiresAt,
            Secure = false,
            SameSite = SameSiteMode.Lax,
        });

        return Ok(result.Data!.AccessToken);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        var refreshToken = Request.Cookies["refreshToken"];
        if (string.IsNullOrEmpty(refreshToken))
            return BadRequest("Không tìm thấy refresh token");

        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
        var userAgent = Request.Headers["User-Agent"].ToString() ?? "Unknown";

        var result = await _mediator.Send(new RefreshAccessTokenCommand(refreshToken, ipAddress, userAgent));

        if (!result.IsSuccess)
        {
            return Unauthorized(result.Message);
        }

        // Cập nhật Cookie mới (Token Rotation)
        Response.Cookies.Append("refreshToken", result.Data!.RefreshToken, new CookieOptions
        {
            HttpOnly = true,
            Expires = result.Data!.RefreshTokenExpiresAt,
            Secure = false,
            SameSite = SameSiteMode.Lax,
        });

        return Ok(result.Data!.AccessToken);
    }

    [HttpPost("send-otp")]
    public async Task<IActionResult> SendOtp([FromBody] SendOtpForRegisterCommand request)
    {
        var result = await _mediator.Send(request);
        if (!result.IsSuccess)
        {
            return BadRequest(result.Message);
        }
        return Ok(result);
    }
}
// ...existing code...

//XFnAMD4mHucm



