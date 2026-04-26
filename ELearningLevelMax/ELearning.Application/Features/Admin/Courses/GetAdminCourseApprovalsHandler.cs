using ELearning.Application.Common;
using ELearning.Application.DTOs.Admin;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MapsterMapper;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Admin.Courses.GetAdminCourseApprovals;

public record GetAdminCourseApprovalsQuery(
    int Page,
    int PageSize,
    CourseStatus? Status = null,
    string? SearchTerm = null) : IRequest<Result<List<AdminCourseApprovalDto>>>;
public class GetAdminCourseApprovalsHandler :
    IRequestHandler<GetAdminCourseApprovalsQuery, Result<List<AdminCourseApprovalDto>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly UserManager<AppUser> _userManager;
    private readonly IMapper _mapper;

    public GetAdminCourseApprovalsHandler(IUnitOfWork unitOfWork, UserManager<AppUser> userManager, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _userManager = userManager;
        _mapper = mapper;
    }

    public async Task<Result<List<AdminCourseApprovalDto>>> Handle(GetAdminCourseApprovalsQuery request, CancellationToken cancellationToken)
    {
        var courses = await _unitOfWork.Repository<Course>().GetPageAsync(
            pageNumber: request.Page,
            pageSize: request.PageSize,
            predicate: c => c.Status == (request.Status ?? c.Status) &&
                          (string.IsNullOrEmpty(request.SearchTerm) ||
                           c.Title!.Contains(request.SearchTerm)),
                           orderBy: c => c.OrderByDescending(c => c.CreatedAt),
            includes: c => c.Instructor);

        var listCourseDto = _mapper.Map<List<AdminCourseApprovalDto>>(courses);

        return Result<List<AdminCourseApprovalDto>>.Success(listCourseDto);
    }

}
