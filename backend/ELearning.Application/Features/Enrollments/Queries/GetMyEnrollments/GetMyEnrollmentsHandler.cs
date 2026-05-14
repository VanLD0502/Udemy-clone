using System.Linq.Expressions;
using ELearning.Application.Common;
using ELearning.Application.Features.Enrollments.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Enrollments.Queries.GetMyEnrollments;

public record GetMyEnrollmentsQuery(
    string? SearchTerm = null,
    int PageNumber = 1,
    int PageSize = 12
) : IRequest<Result<List<MyEnrollmentDto>>>;

public class GetMyEnrollmentsHandler : IRequestHandler<GetMyEnrollmentsQuery, Result<List<MyEnrollmentDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetMyEnrollmentsHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<List<MyEnrollmentDto>>> Handle(GetMyEnrollmentsQuery request, CancellationToken ct)
    {
        var userId = _identityService.GetUserId();
        if (userId <= 0)
        {
            return Result<List<MyEnrollmentDto>>.Failure("Unauthorized", StatusCode.Unauthorized);
        }

        Expression<Func<Enrollment, bool>> predicate = e => e.UserId == userId;

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var term = request.SearchTerm.Trim().ToLower();
            predicate = e => e.UserId == userId && 
                             (e!.Course!.Title!.ToLower().Contains(term) || 
                              e!.Course!.Instructor!.FullName.ToLower().Contains(term));
        }

        var enrollments = await _unitOfWork.Repository<Enrollment>()
            .GetPageAsync(
                pageNumber: request.PageNumber,
                pageSize: request.PageSize,
                predicate: predicate,
                includes: [e => e.Course, e => e.Course.Instructor],
                orderBy: q => q.OrderByDescending(e => e.CreatedAt),
                cancellationToken: ct
            );

        var dtos = enrollments.Select(e => new MyEnrollmentDto
        {
            Id = e.Id,
            CourseId = e.CourseId,
            CourseTitle = e.Course?.Title ?? "Unknown Course",
            CourseSlug = e.Course?.Slug ?? "",
            InstructorName = e.Course?.Instructor?.FullName ?? "Unknown Instructor",
            ThumbnailUrl = e.Course?.ThumbnailKey ?? "", 
            EnrolledAt = e.CreatedAt ?? DateTime.UtcNow
        }).ToList();

        return Result<List<MyEnrollmentDto>>.Success(dtos);
    }
}
