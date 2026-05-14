using ELearning.Application.Features.Assets.Commands.CreateFileAsset;
using ELearning.Application.Features.Assets.Commands.CropImage;
using ELearning.Application.Features.Assets.Commands.CompleteMultipart;
using ELearning.Application.Features.Assets.Commands.CreateVideoAsset;
using ELearning.Application.Features.Assets.Commands.DeleteAsset;
using ELearning.Application.Features.Assets.Commands.MultipartUploadInit;
using ELearning.Application.Features.Assets.Commands.UploadInit;
using ELearning.Application.Features.Assets.Queries.GetAssetsQuery;
using ELearning.Application.Features.Lectures.Commands.AssignResoureForLecture;
using ELearning.Application.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ELearning.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AssetsController : ControllerBase
{
    private readonly IAssetService _mediaService;
    private readonly IMediator _mediator;
    private readonly IStorageService _storageService;

    public AssetsController(IAssetService mediaService, IMediator mediator, IStorageService storageService)
    {
        _mediaService = mediaService;
        _mediator = mediator;
        _storageService = storageService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllAssets([FromQuery] GetAssetsQuery query)
    {
        var result = await _mediator.Send(query);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPost("init")]
    public async Task<IActionResult> InitUpload([FromBody] UploadInitCommand request)
    {
        var result = await _mediator.Send(request);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPost("multipart/init")]
    public async Task<IActionResult> InitiateMultipartUpload([FromBody] MultipartUploadCommand request)
    {
        var result = await _mediator.Send(request);

        if (!result.IsSuccess)
            return BadRequest(result.Message);
        return Ok(result.Data);
    }

    [HttpPost("video")]
    public async Task<IActionResult> CreateVideoAsset([FromBody] CreateVideoAssetCommand command)
    {
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPost("file")]
    public async Task<IActionResult> CreateFileAsset([FromBody] CreateFileAssetCommand command)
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


    [HttpPost("assign-resources/{assetId}/lecture/{lectureId}")]
    public async Task<IActionResult> AssignResourceToLecture(long LectureId, long AssetId)
    {
        var command = new AssignResourceForLectureCommand(LectureId, AssetId);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpPost("multipart/complete")]
    public async Task<IActionResult> Complete([FromBody] CompleteMultipartCommand req)
    {
        var result = await _mediator.Send(req);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }

    [HttpDelete("{assetId}")]
    public async Task<IActionResult> DeleteAsset(long assetId)
    {
        var command = new DeleteAssetCommand(assetId);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(result.Message);

        return Ok(result.Data);
    }
}


