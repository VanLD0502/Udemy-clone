

using ELearning.Application.Common;
using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;

public interface ICoursePermissionService
{
    Task<Result<Course>> EnsureInstructorCourse(long courseId);
}
