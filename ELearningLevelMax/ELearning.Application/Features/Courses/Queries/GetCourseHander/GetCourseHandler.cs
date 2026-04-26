using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using MapsterMapper;
using ELearning.Application.Common.Helper;
using ELearning.Application.Interfaces;

namespace ELearning.Application.Features.Courses.Queries.GetCourse;

public record GetCourseQuery(long CourseId, Dictionary<string, List<string>> Fieldsets) : IRequest<Result<object>>;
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
            var includes = new List<string>();

            if (request.Fieldsets.TryGetValue("course", out var courseFields))
            {
                if (courseFields.Any(f => f.Equals("instructor", StringComparison.OrdinalIgnoreCase)))
                    includes.Add("Instructor");
                if (courseFields.Any(f => f.Equals("category", StringComparison.OrdinalIgnoreCase)))
                    includes.Add("Category");
                if (courseFields.Any(f => f.Equals("promoVideoAsset", StringComparison.OrdinalIgnoreCase)))
                    includes.Add("PromoVideoAsset");
                if (courseFields.Any(f => f.Equals("topics", StringComparison.OrdinalIgnoreCase) || f.Equals("courseTopics", StringComparison.OrdinalIgnoreCase)))
                {
                    includes.Add("CourseTopics");
                    includes.Add("CourseTopics.Topic");
                }
            }

            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId, includes: includes.ToArray());

            if (course == null)
            {
                return Result<object>.Failure("Course not found.");
            }

            var userId = _identityService.GetUserId();
            Console.WriteLine($"[DEBUG] Course ID: {course.Id}, Course InstructorId: {course.InstructorId}, Current UserId: {userId}");

            if (course.InstructorId != userId && !_identityService.IsAdmin())
            {
                return Result<object>.Failure("You are not the instructor of this course.", StatusCode.Forbidden);
            }

            var shapedData = DataShaper<Course>.ShapeData(course, request.Fieldsets, "course");

            return Result<object>.Success(shapedData);
        }
        catch (Exception ex)
        {
            return Result<object>.Failure($"An error occurred while fetching the course: {ex.Message}");
        }
    }
}