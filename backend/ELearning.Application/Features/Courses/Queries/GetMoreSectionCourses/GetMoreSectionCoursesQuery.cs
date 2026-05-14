using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Features.Courses.Queries.GetLandingPageData;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetMoreSectionCourses;

// ══════════════════════════════════════════════════════════════
// Query
// ══════════════════════════════════════════════════════════════
public record GetMoreSectionCoursesQuery(
	int UnitIndex,
	long? LastCourseId = null,
	int Skip = 0,
	int Take = 12
) : IRequest<Result<MoreSectionCoursesDto>>;

// ══════════════════════════════════════════════════════════════
// DTO
// ══════════════════════════════════════════════════════════════
public class MoreSectionCoursesDto
{
	public List<CourseDto> Courses { get; set; } = new();
	public bool HasMore { get; set; }
}

// ══════════════════════════════════════════════════════════════
// Handler
// ══════════════════════════════════════════════════════════════
public class GetMoreSectionCoursesHandler : IRequestHandler<GetMoreSectionCoursesQuery, Result<MoreSectionCoursesDto>>
{
	private readonly IUnitOfWork _unitOfWork;
	private readonly IIdentityService _identityService;
	private readonly ICacheService _cacheService;
	private readonly IPriceMatrixCache _priceMatrixCache;
	private readonly ICouponCache _couponCache;

	public GetMoreSectionCoursesHandler(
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

	public async Task<Result<MoreSectionCoursesDto>> Handle(GetMoreSectionCoursesQuery request, CancellationToken ct)
	{
		try
		{
			// Validate unitIndex
			var units = GetLandingPageDataHandler.Units;
			if (request.UnitIndex < 0 || request.UnitIndex >= units.Count)
			{
				return Result<MoreSectionCoursesDto>.Failure("Invalid unit index", StatusCode.BadRequest);
			}

			var unit = units[request.UnitIndex];
			var take = Math.Clamp(request.Take, 1, 24);

			// Resolve CategoryName → CategoryId
			int? categoryId = null;
			if (!string.IsNullOrEmpty(unit.CategoryName))
			{
				var category = await _unitOfWork.Repository<Category>()
					.FirstOrDefaultAsync(c => c.Name == unit.CategoryName && c.ParentCategoryId == null);
				categoryId = category?.Id;
			}

			// Fetch take+1 to check hasMore
			var courses = await _unitOfWork.CourseRepository.GetCoursesForDiscoveryAsync(
				categoryId: categoryId,
				sortBy: unit.SortBy,
				lastCourseId: request.LastCourseId,
				limit: take + 1,
				ct: ct
			);

			var hasMore = courses.Count > take;
			var trimmed = hasMore ? courses.Take(take).ToList() : courses;

			var currencyCode = _identityService.GetCurrencyCode();
			var globalCoupon = await _couponCache.GetGlobalCouponAsync();

			// Reuse the same MapToDto logic from the landing handler
			var handler = new GetLandingPageDataHandler(_unitOfWork, _identityService, _cacheService, _priceMatrixCache, _couponCache);
			var courseDtos = handler.MapToDto(trimmed, currencyCode, globalCoupon);

			return Result<MoreSectionCoursesDto>.Success(new MoreSectionCoursesDto
			{
				Courses = courseDtos,
				HasMore = hasMore
			});
		}
		catch (Exception ex)
		{
			return Result<MoreSectionCoursesDto>.Failure($"Failed to fetch more courses: {ex.Message}");
		}
	}
}
