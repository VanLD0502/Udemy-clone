
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Assets.Queries.GetAssetsQuery;

public record GetAssetsQuery(string? searchName, int Page, int PageSize) : IRequest<Result<List<Asset>>>;

public class GetAssetsQueryHandler : IRequestHandler<GetAssetsQuery, Result<List<Asset>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetAssetsQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<Asset>>> Handle(GetAssetsQuery request, CancellationToken cancellationToken)
    {
        var assets = await _unitOfWork.Repository<Asset>().GetPageAsync(
            predicate: a => a.Class == "asset" && a.LectureId == null && (string.IsNullOrEmpty(request.searchName) || a.Title.Contains(request.searchName)),
            pageNumber: request.Page,
            pageSize: request.PageSize
        );
        return Result<List<Asset>>.Success(assets);
    }
}
