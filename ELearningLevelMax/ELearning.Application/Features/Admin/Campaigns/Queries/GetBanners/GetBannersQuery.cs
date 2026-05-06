using ELearning.Application.Common;
using ELearning.Application.Features.Admin.Campaigns.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Queries.GetBanners;

public record GetBannersQuery : IRequest<Result<List<BannerDto>>>;

public class GetBannersHandler : IRequestHandler<GetBannersQuery, Result<List<BannerDto>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetBannersHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<BannerDto>>> Handle(GetBannersQuery request, CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        var banners = await _unitOfWork.Repository<Banner>().GetAllAsync(
            predicate: b => b.IsActive && 
                         (!b.StartDate.HasValue || b.StartDate <= now) && 
                         (!b.EndDate.HasValue || b.EndDate >= now),
            orderBy: q => q.OrderBy(b => b.DisplayOrder).ThenByDescending(b => b.CreatedAt),
            cancellationToken: cancellationToken
        );

        var dtos = banners.Select(b => new BannerDto
        {
            Id = b.Id,
            Title = b.Title,
            Subtitle = b.Subtitle,
            ImageKey = b.ImageKey,
            LinkUrl = b.LinkUrl,
            CouponCode = b.CouponCode,
            IsActive = b.IsActive,
            DisplayOrder = b.DisplayOrder,
            StartDate = b.StartDate,
            EndDate = b.EndDate,
            CreatedAt = b.CreatedAt
        }).ToList();

        return Result<List<BannerDto>>.Success(dtos);
    }
}
