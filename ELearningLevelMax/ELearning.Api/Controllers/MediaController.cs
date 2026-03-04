using System.Security.Claims;
using ELearning.Application.Interfaces;
using ELearning.Domain.Common;
using ELearning.Models.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/media")]
public class MediaController : ControllerBase
{
    private readonly IMediaService _mediaService;

    public MediaController(IMediaService mediaService)
    {
        _mediaService = mediaService;
    }

    [HttpPost("upload")]
    [Authorize]
    public async Task<IActionResult> UploadMedia(IFormFile file, [FromQuery] MediaType type)
    {
        var ownerId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(ownerId)) return Unauthorized();

        try
        {
            // Bạn có thể thêm validation dung lượng file ở đây
            if (type == MediaType.Video && file.Length > 100 * 1024 * 1024)
                return BadRequest("Video không được quá 100MB");

            var media = await _mediaService.UploadMediaAsync(file, type, ownerId);
            return Ok(new
            {
                Message = "Upload thành công",
                Data = media
            });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}