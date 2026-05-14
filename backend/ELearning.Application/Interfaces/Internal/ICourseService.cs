
using ELearning.Application.Common;
using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;


public interface ICourseService {
    Task<Result<Course>> EnsureInstructorCourse(long courseId);
}