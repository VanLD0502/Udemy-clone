
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.IdentityModel.Tokens;
using MapsterMapper;
using ELearning.Application.Common.Helper;
using ELearning.Application.Interfaces;

namespace ELearning.Application.Features.Courses.Queries.GetCourse;

public record GetCourseQuery(long CourseId, string Fields) : IRequest<Result<object>>;
public class GetCourseHandler : IRequestHandler<GetCourseQuery, Result<object>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly IIdentityService _identityService;

    public GetCourseHandler(IUnitOfWork unitOfWork, IMapper mapper, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _identityService = identityService;
    }
    public async Task<Result<object>> Handle(GetCourseQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);

            if (course == null)
            {
                return Result<object>.Failure("Course not found.");
            }

            if (course.InstructorId != _identityService.GetUserId())
            {
                return Result<object>.Failure("You are not the instructor of this course.", StatusCode.Forbidden);
            }

            var fields = request.Fields.Split(',').Select(f => f.Trim()).ToList();

            var shapedData = DataShaper<Course>.ShapeData(course, fields);

            return Result<object>.Success(shapedData);
        }
        catch (Exception ex)
        {
            return Result<object>.Failure($"An error occurred while fetching the course: {ex.Message}");
        }
    }
}