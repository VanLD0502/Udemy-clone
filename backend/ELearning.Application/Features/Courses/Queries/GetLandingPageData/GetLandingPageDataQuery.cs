using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Enums;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetLandingPageData;

// ══════════════════════════════════════════════════════════════
// Query
// ══════════════════════════════════════════════════════════════
public record GetLandingPageDataQuery(
	int Offset = 0,
	int Limit = 3
) : IRequest<Result<LandingSectionsResultDto>>;

// ══════════════════════════════════════════════════════════════
// DTOs
// ══════════════════════════════════════════════════════════════
public class LandingSectionsResultDto
{
	public List<LandingSectionDto> Sections { get; set; } = new();
	public BannerDto? ActiveBanner { get; set; }
	public bool HasMoreSections { get; set; }
	public int TotalSections { get; set; }
}

public class LandingSectionDto
{
	public int UnitIndex { get; set; }
	public string Title { get; set; } = string.Empty;
	public List<CourseDto> Courses { get; set; } = new();
	public bool HasMoreCourses { get; set; }
}

public class BannerDto
{
	public string Title { get; set; } = string.Empty;
	public string Subtitle { get; set; } = string.Empty;
	public string ImageKey { get; set; } = string.Empty;
	public string? LinkUrl { get; set; }
	public string? CouponCode { get; set; }
}

// ══════════════════════════════════════════════════════════════
// Section Unit Definition (in-memory config)
// ══════════════════════════════════════════════════════════════
public class LandingSectionUnit
{
	public string? Title { get; set; } 
	public string? CategoryName { get; set; }
	public PublishCourseSortBy SortBy { get; set; } = PublishCourseSortBy.Newest;
	public int InitialLimit { get; set; } = 12;
}

// ══════════════════════════════════════════════════════════════
// Handler
// ══════════════════════════════════════════════════════════════
public class GetLandingPageDataHandler : IRequestHandler<GetLandingPageDataQuery, Result<LandingSectionsResultDto>>
{
	private readonly IUnitOfWork _unitOfWork;
	private readonly IIdentityService _identityService;
	private readonly ICacheService _cacheService;
	private readonly IPriceMatrixCache _priceMatrixCache;
	private readonly ICouponCache _couponCache;

	// Server-driven section definitions — dynamic titles based on CategoryName
	internal static readonly List<LandingSectionUnit> Units = new()
	{
		new() { CategoryName = "Development", SortBy = PublishCourseSortBy.Newest },
		new() { CategoryName = "Design", SortBy = PublishCourseSortBy.Newest },
		new() { Title = "Top Trending Courses", SortBy = PublishCourseSortBy.MostReviewed },
		new() { CategoryName = "Business", SortBy = PublishCourseSortBy.HighestRated },
		new() { CategoryName = "IT & Software", SortBy = PublishCourseSortBy.Newest },
		new() { Title = "Top Rated by Students", SortBy = PublishCourseSortBy.HighestRated },
		new() { CategoryName = "Marketing", SortBy = PublishCourseSortBy.Newest },
		new() { CategoryName = "Lifestyle", SortBy = PublishCourseSortBy.MostReviewed },
	};

	public GetLandingPageDataHandler(
		IUnitOfWork unitOfWork,
		IIdentityService identityService,
		ICacheService cacheService,
		IPriceMatrixCache priceMatrixCache,
		ICouponCache couponCache)
	{
		_unitOfWork = unitOfWork;
		_identityService = identityService;
		_cacheService = cacheService;
		_priceMatrixCache = priceMatrixCache;
		_couponCache = couponCache;
	}

	public async Task<Result<LandingSectionsResultDto>> Handle(GetLandingPageDataQuery request, CancellationToken ct)
	{
		try
		{
			var currencyCode = _identityService.GetCurrencyCode();
			var globalCoupon = await _couponCache.GetGlobalCouponAsync();

			// Build CategoryName → CategoryId map (one DB call)
			var categories = await _unitOfWork.Repository<Category>()
				.GetAllAsync(predicate: c => c.ParentCategoryId == null);
			var categoryMap = categories.ToDictionary(c => c.Name, c => c.Id, StringComparer.OrdinalIgnoreCase);

			// Slice the units based on offset/limit
			var totalSections = Units.Count;
			var offset = Math.Clamp(request.Offset, 0, totalSections);
			var limit = Math.Clamp(request.Limit, 1, 10);
			var selectedUnits = Units.Skip(offset).Take(limit).ToList();

			// Build sections sequentially (DbContext is not thread-safe)
			var sections = new List<LandingSectionDto>();
			var couponId = globalCoupon?.Id ?? 0;

			foreach (var (unit, idx) in selectedUnits.Select((u, i) => (u, i)))
			{
				// Determine Display Title
				string displayTitle = unit.Title ?? (!string.IsNullOrEmpty(unit.CategoryName) 
					? $"Top {unit.CategoryName} Courses" 
					: "Featured Courses");

				// Cache key for RAW course entities (Shared across all users/currencies)
				string sectionCacheKey = $"landing:section:courses:{displayTitle.Replace(" ", "_")}";
				
				var cachedCourses = await _cacheService.GetAsync<List<Course>>(sectionCacheKey);
				List<Course> coursesToMap;

				if (cachedCourses != null)
				{
					coursesToMap = cachedCourses;
				}
				else
				{
					int? categoryId = null;
					if (!string.IsNullOrEmpty(unit.CategoryName) && categoryMap.TryGetValue(unit.CategoryName, out var catId))
					{
						categoryId = catId;
					}

					// Fetch InitialLimit + 1 to determine hasMore
					var coursesFromDb = await _unitOfWork.CourseRepository.GetCoursesForDiscoveryAsync(
						categoryId: categoryId,
						sortBy: unit.SortBy,
						limit: unit.InitialLimit + 1,
						ct: ct
					);

					coursesToMap = coursesFromDb;

					// Cache raw entities for 10 minutes
					await _cacheService.SetAsync(sectionCacheKey, coursesToMap, TimeSpan.FromMinutes(10));
				}

				var hasMore = coursesToMap.Count > unit.InitialLimit;
				var trimmed = hasMore ? coursesToMap.Take(unit.InitialLimit).ToList() : coursesToMap;

				sections.Add(new LandingSectionDto
				{
					UnitIndex = offset + idx,
					Title = displayTitle,
					Courses = MapToDto(trimmed, currencyCode, globalCoupon),
					HasMoreCourses = hasMore
				});
			}

			// Banner only on first page
			BannerDto? bannerDto = null;
			if (request.Offset == 0)
			{
				string bannerCacheKey = "landing:banner:active";
				bannerDto = await _cacheService.GetAsync<BannerDto>(bannerCacheKey);

				if (bannerDto == null)
				{
					var activeBanner = await _unitOfWork.Repository<Banner>()
						.FirstOrDefaultAsync(
							predicate: b => b.IsActive,
							orderBy: q => q.OrderByDescending(b => b.CreatedAt)
						);

					if (activeBanner != null)
					{
						bannerDto = new BannerDto
						{
							Title = activeBanner.Title,
							Subtitle = activeBanner.Subtitle,
							ImageKey = activeBanner.ImageKey,
							LinkUrl = activeBanner.LinkUrl,
							CouponCode = activeBanner.CouponCode
						};
						
						await _cacheService.SetAsync(bannerCacheKey, bannerDto, TimeSpan.FromMinutes(30));
					}
				}
			}

			return Result<LandingSectionsResultDto>.Success(new LandingSectionsResultDto
			{
				Sections = sections,
				ActiveBanner = bannerDto,
				HasMoreSections = offset + limit < totalSections,
				TotalSections = totalSections
			});
		}
		catch (Exception ex)
		{
			return Result<LandingSectionsResultDto>.Failure($"Failed to fetch landing page data: {ex.Message}");
		}
	}

	internal List<CourseDto> MapToDto(IEnumerable<Course> courses, string currencyCode, Coupon? globalCoupon)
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

				if (targetTier < currentTier)
				{
					var discountedPrice = _priceMatrixCache.GetPriceResponse(targetTier, currencyCode);
					dto.DiscountPriceInfo = discountedPrice;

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
