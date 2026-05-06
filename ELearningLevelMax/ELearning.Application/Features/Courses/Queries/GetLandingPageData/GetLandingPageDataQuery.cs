using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Enums;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetLandingPageData;

public record GetLandingPageDataQuery(
	int? DevelopmentCategoryId = null,
	int? DesignCategoryId = null
) : IRequest<Result<LandingPageDataDto>>;

public class LandingPageDataDto
{
	public List<CourseDto> TechVanguard { get; set; } = new();
	public List<CourseDto> CreativeMastery { get; set; } = new();
	public List<CourseDto> PulseOfLearning { get; set; } = new();
	public BannerDto? ActiveBanner { get; set; }
}

public class BannerDto
{
	public string Title { get; set; } = string.Empty;
	public string Subtitle { get; set; } = string.Empty;
	public string ImageKey { get; set; } = string.Empty;
	public string? LinkUrl { get; set; }
	public string? CouponCode { get; set; }
}

public class GetLandingPageDataHandler : IRequestHandler<GetLandingPageDataQuery, Result<LandingPageDataDto>>
{
	private readonly IUnitOfWork _unitOfWork;
	private readonly IIdentityService _identityService;
	private readonly IPriceMatrixCache _priceMatrixCache;
	private readonly ICouponCache _couponCache;

	public GetLandingPageDataHandler(
		IUnitOfWork unitOfWork,
		IIdentityService identityService,
		IPriceMatrixCache priceMatrixCache,
		ICouponCache couponCache)
	{
		_unitOfWork = unitOfWork;
		_identityService = identityService;
		_priceMatrixCache = priceMatrixCache;
		_couponCache = couponCache;
	}

	public async Task<Result<LandingPageDataDto>> Handle(GetLandingPageDataQuery request, CancellationToken cancellationToken)
	{
		try
		{
			var currencyCode = _identityService.GetCurrencyCode();

			// Get global campaign info
			var globalCoupon = await _couponCache.GetGlobalCouponAsync();
			var activeBanner = await _unitOfWork.Repository<Banner>()
				.FirstOrDefaultAsync(
					predicate: b => b.IsActive,
					orderBy: q => q.OrderByDescending(b => b.CreatedAt)
				);

			// Run queries in parallel for better performance
			var techTask = _unitOfWork.CourseRepository.GetPublishedCoursesAsync(
				categoryId: request.DevelopmentCategoryId,
				sortBy: PublishCourseSortBy.Newest,
				limit: 23,
				ct: cancellationToken
			);

			var creativeTask = _unitOfWork.CourseRepository.GetPublishedCoursesAsync(
				categoryId: request.DesignCategoryId,
				sortBy: PublishCourseSortBy.Newest,
				limit: 23,
				ct: cancellationToken
			);

			var pulseTask = _unitOfWork.CourseRepository.GetPublishedCoursesAsync(
				sortBy: PublishCourseSortBy.MostReviewed,
				limit: 23,
				ct: cancellationToken
			);

			await Task.WhenAll(techTask, creativeTask, pulseTask);

			var result = new LandingPageDataDto
			{
				TechVanguard = MapToDto(await techTask, currencyCode, globalCoupon),
				CreativeMastery = MapToDto(await creativeTask, currencyCode, globalCoupon),
				PulseOfLearning = MapToDto(await pulseTask, currencyCode, globalCoupon),
				ActiveBanner = activeBanner == null ? null : new BannerDto
				{
					Title = activeBanner.Title,
					Subtitle = activeBanner.Subtitle,
					ImageKey = activeBanner.ImageKey,
					LinkUrl = activeBanner.LinkUrl,
					CouponCode = activeBanner.CouponCode
				}
			};

			return Result<LandingPageDataDto>.Success(result);
		}
		catch (Exception ex)
		{
			return Result<LandingPageDataDto>.Failure($"Failed to fetch landing page data: {ex.Message}");
		}
	}

	private List<CourseDto> MapToDto(IEnumerable<Course> courses, string currencyCode, Coupon? globalCoupon)
	{
		return courses.Select(c =>
		{
			var dto = new CourseDto
			{
				Id = c.Id,
				Title = c.Title ?? "",
				Slug = c.Slug ?? "",
				ThumbnailKey = c.ThumbnailKey ?? "",
				InstructorName = c.Instructor?.FullName ?? "Unknown",
				Level = c.Level,
				IsPaid = c.IsPaid ?? false,
				PriceInfo = _priceMatrixCache.GetPriceResponse(c.PriceTierId ?? 0, currencyCode),
				Rating = c.Rating ?? 0,
				ReviewCount = c.NumReviews ?? 0,
				VideoLength = c.VideoLength
			};

			// Apply Global Discount Logic (Udemy Style)
			if (globalCoupon != null && globalCoupon.Type == CouponType.TierMapping && c.IsPaid == true)
			{
				int currentTier = c.PriceTierId ?? 0;
				int targetTier = 1;

				if (currentTier >= 21) targetTier = 3;
				else if (currentTier >= 11) targetTier = 2;
				else targetTier = 1;

				// Only apply if target tier is lower (cheaper) than current
				if (targetTier < currentTier)
				{
					var discountedPrice = _priceMatrixCache.GetPriceResponse(targetTier, currencyCode);
					dto.DiscountPriceInfo = discountedPrice;
					
					// Calculate Discount Percent
					if (dto.PriceInfo.Amount > 0)
					{
						dto.DiscountPercent = (int)(100 - (discountedPrice.Amount * 100 / dto.PriceInfo.Amount));
					}
				}
			}

			return dto;
		}).ToList();
	}
}
