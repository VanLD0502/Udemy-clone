using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using MediatR;

namespace ELearning.Application.Features.Videos.Queries.GetVideoStreamQuery;

public class GetVideoStreamHandler : IRequestHandler<GetVideoStreamQuery, Result<Stream>>
{
    private readonly IVideoService _videoService;

    public GetVideoStreamHandler(IVideoService videoService)
    {
        _videoService = videoService;
    }

    public async Task<Result<Stream>> Handle(GetVideoStreamQuery request, CancellationToken cancellationToken)
    {
        string filePath = $"path/to/video/{request.VideoId}.mp4";
        var stream = await _videoService.GetVideoStreamAsync(request.VideoId, filePath);
        return Result<Stream>.Success(stream);
    }
}