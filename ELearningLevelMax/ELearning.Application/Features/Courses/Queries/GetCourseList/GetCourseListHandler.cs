using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using ELearning.Domain.Enums;
using System.Linq.Expressions;

namespace ELearning.Application.Features.Courses.Queries.GetCourseList;

public record GetCourseListQuery(int page, int pageSize, CourseStatus? status = null, string? searchTerm = null) : IRequest<Result<List<CourseDto>>>;

public class GetCourseListHandler : IRequestHandler<GetCourseListQuery, Result<List<CourseDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IPriceMatrixCache _priceMatrixCache;

    public GetCourseListHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IPriceMatrixCache priceMatrixCache)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _priceMatrixCache = priceMatrixCache;
    }

    public async Task<Result<List<CourseDto>>> Handle(GetCourseListQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var userId = _identityService.GetUserId();
            Expression<Func<Course, bool>> predicate = c => c.InstructorId == userId;

            if (request.status.HasValue || !string.IsNullOrEmpty(request.searchTerm))
            {
                predicate = c =>
                    c.InstructorId == userId &&
                    (!request.status.HasValue || c.Status == request.status.Value) &&
                    (string.IsNullOrEmpty(request.searchTerm) || (c.Title != null && c.Title.Contains(request.searchTerm)));
            }

            var courses = await _unitOfWork.Repository<Course>().GetPageAsync(
                pageNumber: request.page,
                pageSize: request.pageSize,
                predicate: predicate,
                orderBy: q => q.OrderByDescending(c => c.CreatedAt),
                includes: [c => c.Instructor, c => c.PriceTier!]
            );

            var currencyCode = "VND";
            if (userId > 0)
            {
                var user = await _unitOfWork.Repository<AppUser>().FirstOrDefaultAsync(u => u.Id == userId);
                currencyCode = user?.CurrencyCode ?? "VND";
            }

            var courseDtos = courses.Select(c => new CourseDto
            {
                Id = c.Id,
                Title = c.Title ?? "",
                Slug = c.Slug ?? "",
                ThumbnailKey = c.ThumbnailKey ?? "",
                InstructorName = c.Instructor?.FullName ?? "Unknown",
                Level = c.Level,
                IsPaid = c.IsPaid ?? false,
                Status = c.Status ?? CourseStatus.Draft,
                Rating = c.Rating ?? 0,
                ReviewCount = c.NumReviews ?? 0,
                VideoLength = c.VideoLength,
                PriceInfo = _priceMatrixCache.GetPriceResponse(c.PriceTierId ?? 0, currencyCode),
                StudentCount = 0, // TODO: Implement student count
                Progress = 0 // TODO: Implement completeness logic
            }).ToList();

            return Result<List<CourseDto>>.Success(courseDtos);
        }
        catch (Exception ex)
        {
            return Result<List<CourseDto>>.Failure($"An error occurred while fetching the courses: {ex.Message}");
        }
    }
}


