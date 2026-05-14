using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Application.Features.Admin.Campaigns.DTOs;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Queries.GetGlobalCampaigns;

public record GetGlobalCampaignsQuery : IRequest<Result<List<BannerDto>>>;

public class GetGlobalCampaignsHandler : IRequestHandler<GetGlobalCampaignsQuery, Result<List<BannerDto>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetGlobalCampaignsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<BannerDto>>> Handle(GetGlobalCampaignsQuery request, CancellationToken cancellationToken)
    {
        try
        {
            // Get all banners that have a coupon (considered as campaigns)
            var banners = await _unitOfWork.Repository<Banner>()
                .GetAllAsync(b => b.CouponId != null || !string.IsNullOrEmpty(b.CouponCode));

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
        catch (Exception ex)
        {
            return Result<List<BannerDto>>.Failure($"Failed to get global campaigns: {ex.Message}");
        }
    }
}
