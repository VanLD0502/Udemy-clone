
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Lectures.Commands.RemoveAssetFromLecture;

public record RemoveAssetFromLectureCommand(long CourseId, long LectureId, long AssetId) : IRequest<Result<string>>;

public class RemoveAssetFromLectureHandler : IRequestHandler<RemoveAssetFromLectureCommand, Result<string>>
{
    private readonly IIdentityService _identityService;
    private readonly IUnitOfWork _unitOfWork;

    public RemoveAssetFromLectureHandler(IIdentityService identityService, IUnitOfWork unitOfWork)
    {
        _identityService = identityService;
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<string>> Handle(RemoveAssetFromLectureCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var asset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.Id == request.AssetId);

        if (asset == null || asset.LectureId != request.LectureId)
        {
            return Result<string>.Failure("Asset not found in the specified lecture.");
        }

        if (asset.UserId != userId)
        {
            return Result<string>.Failure("You don't have permission to remove this asset from the lecture.", StatusCode.Forbidden);
        }

        if (asset == null)
        {
            return Result<string>.Failure("Asset not found in the specified lecture.");
        }

        asset.LectureId = null;

        await _unitOfWork.SaveChangesAsync();
        return Result<string>.Success("Asset removed from lecture successfully.");

    }
}