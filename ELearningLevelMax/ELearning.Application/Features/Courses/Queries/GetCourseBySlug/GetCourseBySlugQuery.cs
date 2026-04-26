using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
using ELearning.Application.Interfaces;
using ELearning.Application.Dtos;

namespace ELearning.Application.Features.Courses.Queries.GetCourseBySlug;

public record GetCourseBySlugQuery(string Slug) : IRequest<Result<CourseDetailDto>>;

public class GetCourseBySlugHandler : IRequestHandler<GetCourseBySlugQuery, Result<CourseDetailDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IPriceMatrixCache _priceMatrixCache;

    public GetCourseBySlugHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IPriceMatrixCache priceMatrixCache)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _priceMatrixCache = priceMatrixCache;
    }

    public async Task<Result<CourseDetailDto>> Handle(GetCourseBySlugQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(
                c => c.Slug == request.Slug && c.Status == CourseStatus.Published,
                includes: [c => c.Instructor, c => c.PriceTier!, c => c.Category!, c => c.SubCategory!, c => c.PromoVideoAsset!]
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
                isEnrolled = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => e.CourseId == course.Id && e.UserId == userId);
                isOwner = course.InstructorId == userId;
                
                // Debug log
                Console.WriteLine($"[AuthCheck] Course: {course.Id}, Instructor: {course.InstructorId}, CurrentUser: {userId}, IsOwner: {isOwner}");
            }

            var currencyCode = _identityService.GetCurrencyCode();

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
                PriceInfo = _priceMatrixCache.GetPriceResponse(course.PriceTierId ?? 0, currencyCode)
            };

            return Result<CourseDetailDto>.Success(courseDto);
        }
        catch (Exception ex)
        {
            return Result<CourseDetailDto>.Failure($"An error occurred while fetching course by slug: {ex.Message}");
        }
    }
}
