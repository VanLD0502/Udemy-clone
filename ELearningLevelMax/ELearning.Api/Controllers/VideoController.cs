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
}