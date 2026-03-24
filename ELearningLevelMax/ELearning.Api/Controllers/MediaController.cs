using System.Security.Claims;
using Amazon.S3;
using ELearning.Application.Features.Media.Commands.CreateVideoAsset;
using ELearning.Application.Features.Media.Commands.UploadInit;
using ELearning.Application.Interfaces;
using ELearning.Domain.Common;
using ELearning.Models.Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/media")]
[Authorize]
public class MediaController : ControllerBase
{
    private readonly IMediaService _mediaService;
    private readonly IMediator _mediator;

    public MediaController(IMediaService mediaService, IMediator mediator, IAmazonS3 amazonS3)
    {
        _mediaService = mediaService;
        _mediator = mediator;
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

    [HttpPost("init")]
    public async Task<IActionResult> InitUpload([FromBody] UploadInitCommand request)
    {
        var result = await _mediator.Send(request);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPost("video-asset")]
    public async Task<IActionResult> CreateVideoAsset([FromBody] CreateVideoAssetCommand command)
    {
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPost("crop-images")]
    public async Task<IActionResult> CropImages([FromBody] CropImageCommand command)
    {
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }




}