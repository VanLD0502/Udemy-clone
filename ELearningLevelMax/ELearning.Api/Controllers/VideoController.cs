using ELearning.Application.DTOs;
using ELearning.Application.Features.Videos.Commands.CompleteUpload;
using ELearning.Application.Features.Videos.Commands.GenerateUploadUrl;
using ELearning.Application.Features.Videos.Queries.GetAllVideos;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace ELearning.Controllers;

[ApiController]
[Route("api/videos")]
[Authorize]
public class VideoController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IVideoService _videoService;

    public VideoController(IMediator mediator, IVideoService videoService)
    {
        _mediator = mediator;
        _videoService = videoService;
    }

    [HttpPost("init")]
    public async Task<IActionResult> InitUpload(GenerateUploadUrlCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpPost("{videoId}/complete")]
    public async Task<IActionResult> CompleteUpload(Guid videoId)
    {
        var command = new CompleteUploadCommand(videoId);
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpGet("{videoId}/stream/{**filePath}")]
    public async Task<IActionResult> GetVideoStream(Guid videoId, string filePath)
    {
        // 1. Kiểm tra quyền (Nếu cần như Udemy)
        // var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        // if (!await _videoService.UserHasAccess(userId, videoId)) return Forbid();

        try
        {
            // 2. Lấy luồng dữ liệu từ Storage (MinIO/S3) thông qua Service
            var streamResult = await _videoService.GetVideoStreamAsync(videoId, filePath);

            if (streamResult == null) return NotFound();

            // 3. Xác định Content-Type phù hợp cho HLS
            string contentType = filePath.EndsWith(".m3u8")
                ? "application/x-mpegURL"
                : "video/MP2T";

            // 4. Trả về FileStream
            // FileStreamResult sẽ tự động hỗ trợ Range Request nếu cần
            return File(streamResult, contentType, enableRangeProcessing: true);
        }
        catch (Exception ex)
        {
            // Log error
            return StatusCode(500, "Lỗi khi truyền tải video.");
        }
    }

    [HttpGet("all")]
    public async Task<IActionResult> GetAllVideos(GetVideoQuery query)
    {
        var (id, title, s3Key) = await _mediator.Send(query);
        return Ok(new { Id = id, Title = title, S3Key = s3Key });
    }
}