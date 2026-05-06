using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;

namespace ELearning.Infrastructure.Services;

public class CoursePermissionService : ICoursePermissionService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public CoursePermissionService(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<Course>> EnsureInstructorCourse(long courseId)
    {
        var instructorId = _identityService.GetUserId();
        var course = await _unitOfWork.Repository<Course>()
            .FirstOrDefaultAsync(c => c.Id == courseId);


        if (course == null) return Result<Course>.Failure("Course not found.");
        if (course.InstructorId != instructorId) return Result<Course>.Failure("You do not have permission to access this course.");

        return Result<Course>.Success(course);
    }
}

