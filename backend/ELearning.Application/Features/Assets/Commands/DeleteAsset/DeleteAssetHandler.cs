using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.VisualBasic;

namespace ELearning.Application.Features.Assets.Commands.DeleteAsset;

public record DeleteAssetCommand(long AssetId) : IRequest<Result<string>>;

public class DeleteAssetHandler : IRequestHandler<DeleteAssetCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public DeleteAssetHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }
    public async Task<Result<string>> Handle(DeleteAssetCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var asset = await _unitOfWork.Repository<Asset>().FirstOrDefaultAsync(a => a.Id == request.AssetId && a.UserId == userId);
        if (asset == null)
        {
            return Result<string>.Failure("Asset not found or you don't have permission to delete it.");
        }

        _unitOfWork.Repository<Asset>().Remove(asset);
        await _unitOfWork.SaveChangesAsync();
        return Result<string>.Success("Asset deleted successfully.");
    }


}
