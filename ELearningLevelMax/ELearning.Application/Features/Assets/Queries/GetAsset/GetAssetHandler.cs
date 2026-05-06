

using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Assets.Queries.GetAsset;

public class GetAssetQuery : IRequest<Result<Asset>>
{
    public Guid AssetId { get; set; }
}
public class GetAssetHandler : IRequestHandler<GetAssetQuery, Result<Asset>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetAssetHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Asset>> Handle(GetAssetQuery request, CancellationToken cancellationToken)
    {
        var asset = await _unitOfWork.Repository<Asset>().GetByIdAsync(request.AssetId);
        if (asset == null) return Result<Asset>.Failure("Asset not found");

        return Result<Asset>.Success(asset);
    }
}
