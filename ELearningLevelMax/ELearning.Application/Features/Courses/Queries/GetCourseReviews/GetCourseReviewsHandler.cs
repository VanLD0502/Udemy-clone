using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
using System.Linq.Expressions;

namespace ELearning.Application.Features.Courses.Queries.GetCourseReviews;

public record GetCourseReviewsQuery(
    long CourseId,
    DateTime? Cursor = null,
    int PageSize = 8,
    int? Rating = null
) : IRequest<Result<PaginatedReviewsDto>>;

public record PaginatedReviewsDto(
    List<StudentReviewDto> Reviews,
    DateTime? NextCursor,
    int TotalCount,
    Dictionary<int, int> RatingCounts
);

public class GetCourseReviewsHandler : IRequestHandler<GetCourseReviewsQuery, Result<PaginatedReviewsDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetCourseReviewsHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<Result<PaginatedReviewsDto>> Handle(GetCourseReviewsQuery request, CancellationToken cancellationToken)
    {
        var (reviews, nextCursor, totalCount, ratingCounts) = await _unitOfWork.StudentReviewRepository
            .GetPagedReviewsWithStatsAsync(
                request.CourseId,
                request.Cursor,
                request.PageSize,
                request.Rating,
                cancellationToken);

        var reviewDtos = _mapper.Map<List<StudentReviewDto>>(reviews);

        return Result<PaginatedReviewsDto>.Success(new PaginatedReviewsDto(
            reviewDtos,
            nextCursor,
            totalCount,
            ratingCounts
        ));
    }
}

