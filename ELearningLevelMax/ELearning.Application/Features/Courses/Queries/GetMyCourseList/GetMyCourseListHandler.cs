


using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.IdentityModel.Tokens;
using MapsterMapper;
using ELearning.Domain.Enums;
using System.Linq.Expressions;
using System.Security.Principal;
using ELearning.Application.Interfaces;

namespace ELearning.Application.Features.Courses.Queries.GetMyCourseList;



public record GetMyCourseListQuery(CourseStatus? status = null, string? searchTerm = null) : IRequest<Result<List<Course>>>;

public class GetMyCourseListHandler : IRequestHandler<GetMyCourseListQuery, Result<List<Course>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly IIdentityService _identityService;

    public GetMyCourseListHandler(IUnitOfWork unitOfWork, IMapper mapper, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _identityService = identityService;
    }
    public async Task<Result<List<Course>>> Handle(GetMyCourseListQuery request, CancellationToken cancellationToken)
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

            var courses = await _unitOfWork.Repository<Course>().GetAllAsync(predicate: predicate);

            return Result<List<Course>>.Success(courses);
        }
        catch (Exception ex)
        {
            return Result<List<Course>>.Failure($"An error occurred while fetching the courses: {ex.Message}");
        }
    }
}