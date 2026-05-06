using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using ELearning.Application.Interfaces;


namespace ELearning.Application.Features.Courses.Queries.GetCourseBySlug;

public record GetCourseBySlugQuery(string Slug) : IRequest<Result<CourseDetailDto>>;

public class GetCourseBySlugHandler : IRequestHandler<GetCourseBySlugQuery, Result<CourseDetailDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IPriceMatrixCache _priceMatrixCache;
    private readonly ICouponCache _couponCache;

    public GetCourseBySlugHandler(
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

    public async Task<Result<CourseDetailDto>> Handle(GetCourseBySlugQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(
                c => c.Slug == request.Slug && c.Status == CourseStatus.Published,
                includes: [c => c.Instructor, c => c.PriceTier!, c => c.Category!, c => c.SubCategory!, c => c.PromoVideoAsset!, c => c.RatingSummary!]
            );

            if (course == null)
            {
                return Result<CourseDetailDto>.Failure("Course not found.", StatusCode.NotFound);
            }

            var userId = _identityService.GetUserId();
            var isEnrolled = false;
            var isOwner = false;

            if (userId > 0)
            {
                isEnrolled = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => e.CourseId == course.Id && e.UserId == userId, cancellationToken);
                isOwner = course.InstructorId == userId;
                
                // Debug log
                Console.WriteLine($"[AuthCheck] Course: {course.Id}, Instructor: {course.InstructorId}, CurrentUser: {userId}, IsOwner: {isOwner}");
            }

            var currencyCode = _identityService.GetCurrencyCode();
            var globalCoupon = await _couponCache.GetGlobalCouponAsync();

            var courseDto = new CourseDetailDto
            {
                Id = course.Id,
                InstructorId = course.InstructorId,
                Title = course.Title,
                Subtitle = course.Subtitle,
                Slug = course.Slug,
                Description = course.Description,
                ThumbnailKey = course.ThumbnailKey,
                CategoryId = course.CategoryId,
                SubCategoryId = course.SubCategoryId,
                Level = course.Level,
                PriceTierId = course.PriceTierId,
                Language = course.Language,
                Requirements = course.Requirements,
                WhatYouWillLearn = course.WhatYouWillLearn,
                WhoIsCourseFor = course.WhoIsCourseFor,
                Status = course.Status,
                IsPaid = course.IsPaid,
                VideoLength = course.VideoLength,
                PriceTier = course.PriceTier,
                Instructor = course.Instructor,
                Category = course.Category,
                SubCategory = course.SubCategory,
                PromoVideoAssetId = course.PromoVideoAssetId,
                PromoVideoAsset = course.PromoVideoAsset,
                IsEnrolled = isEnrolled,
                IsOwner = isOwner,
                Rating = course.Rating ?? 0,
                ReviewCount = course.NumReviews ?? 0,
                UpdatedAt = course.UpdatedAt,
                Rating1Count = course.RatingSummary?.Rating1Count ?? 0,
                Rating2Count = course.RatingSummary?.Rating2Count ?? 0,
                Rating3Count = course.RatingSummary?.Rating3Count ?? 0,
                Rating4Count = course.RatingSummary?.Rating4Count ?? 0,
                Rating5Count = course.RatingSummary?.Rating5Count ?? 0,
                PriceInfo = _priceMatrixCache.GetPriceResponse(course.PriceTierId ?? 0, currencyCode)
            };

            // Apply Global Discount Logic (Udemy Style)
            if (globalCoupon != null && globalCoupon.Type == CouponType.TierMapping && course.IsPaid == true)
            {
                int currentTier = course.PriceTierId ?? 0;
                int targetTier = 1;

                if (currentTier >= 21) targetTier = 3;
                else if (currentTier >= 11) targetTier = 2;
                else targetTier = 1;

                if (targetTier < currentTier)
                {
                    var discountedPrice = _priceMatrixCache.GetPriceResponse(targetTier, currencyCode);
                    courseDto.DiscountPriceInfo = discountedPrice;

                    if (courseDto.PriceInfo.Amount > 0)
                    {
                        courseDto.DiscountPercent = (int)(100 - (discountedPrice.Amount * 100 / courseDto.PriceInfo.Amount));
                    }
                }
            }

            return Result<CourseDetailDto>.Success(courseDto);
        }
        catch (Exception ex)
        {
            return Result<CourseDetailDto>.Failure($"An error occurred while fetching course by slug: {ex.Message}");
        }
    }
}





