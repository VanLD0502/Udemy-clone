
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Videos.Queries.GetAllVideos;

public class GetVideoHandler : IRequestHandler<GetVideoQuery, (Guid, string, string)>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetVideoHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<(Guid, string, string)> Handle(GetVideoQuery request, CancellationToken cancellationToken)
    {
        var video = await _unitOfWork.Repository<CourseVideo>().FirstOrDefaultAsync(v => true);

        if (video == null)
        {
            throw new Exception("No videos found.");
        }
        Console.WriteLine($"Video found: {video.Title} (ID: {video.Id})");
        return (video.Id, video.Title, video.S3Key);
    }
}