using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetPublishedCourses;

public record GetPublishedCoursesQuery(
    string? SearchQuery = null,
    int? CategoryId = null,
    int? SubCategoryId = null,
    string? VideoDuration = null,
    List<long>? TopicIds = null,
    CourseLevel? Level = null,
    double? MinRating = null,
    PublishCourseSortBy SortBy = PublishCourseSortBy.Newest,
    int Offset = 0,
    int Limit = 10
) : IRequest<Result<List<CourseDto>>>;

public class GetPublishedCoursesHandler : IRequestHandler<GetPublishedCoursesQuery, Result<List<CourseDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IPriceMatrixCache _priceMatrixCache;

    public GetPublishedCoursesHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IPriceMatrixCache priceMatrixCache)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _priceMatrixCache = priceMatrixCache;
    }

    public async Task<Result<List<CourseDto>>> Handle(GetPublishedCoursesQuery request, CancellationToken cancellationToken)
    {
        try
        {
            // 1. Fetch data through specialized repository (Infrastructure handles the "how")
            var courses = await _unitOfWork.CourseRepository.SearchPublishedCoursesAsync(
                search: request.SearchQuery,
                categoryId: request.CategoryId,
                subCategoryId: request.SubCategoryId,
                durationRange: request.VideoDuration,
                topicIds: request.TopicIds,
                level: request.Level,
                minRating: request.MinRating,
                sortBy: request.SortBy,
                offset: request.Offset,
                limit: request.Limit,
                ct: cancellationToken
            );

            // 2. Get currency from IdentityService (Rule 3.2 - decoupled from DB fetch)
            var currencyCode = _identityService.GetCurrencyCode();

            // 3. Map to DTO (Glue logic)
            var courseDtos = courses.Select(c => new CourseDto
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
            }).ToList();

            return Result<List<CourseDto>>.Success(courseDtos);
        }
        catch (Exception ex)
        {
            return Result<List<CourseDto>>.Failure($"An error occurred while fetching published courses: {ex.Message}");
        }
    }
}



