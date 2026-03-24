
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.IdentityModel.Tokens;
using MapsterMapper;
using ELearning.Application.Common.Helper;

namespace ELearning.Application.Features.Courses.Queries.GetCourse;

public record GetCourseQuery(long CourseId, string Fields) : IRequest<Result<object>>;
public class GetCourseHandler : IRequestHandler<GetCourseQuery, Result<object>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public GetCourseHandler(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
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