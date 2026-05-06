using ELearning.Application.Features.Admin.DTOs;


using ELearning.Application.Common;

using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Admin.Courses.GetAdminCourseReviewings;

public record GetAdminCourseReviewingQuery(int Page, int PageSize, ReviewStatus? Status, string? SearchTerm) : IRequest<Result<List<AdminCourseReviewingDto>>>;


public class GetAdminCourseReviewingsHandler : IRequestHandler<GetAdminCourseReviewingQuery, Result<List<AdminCourseReviewingDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetAdminCourseReviewingsHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<Result<List<AdminCourseReviewingDto>>> Handle(GetAdminCourseReviewingQuery request, CancellationToken cancellationToken)
    {
        var reviews = await _unitOfWork.Repository<CourseReview>().GetPageAsync(
            pageNumber: request.Page,
            pageSize: request.PageSize,
            predicate: c => c.Status == (request.Status ?? ReviewStatus.Reviewing),
            orderBy: c => c.OrderByDescending(c => c.CreatedAt),
            includes: [c => c.Course, c => c.Reviewer]);

        var listCourseDto = _mapper.Map<List<AdminCourseReviewingDto>>(reviews);

        return Result<List<AdminCourseReviewingDto>>.Success(listCourseDto);
    }
}




