using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Domain.Entities;

namespace ELearning.Application.Interfaces;

public interface ICourseService
{
    Task<Result<CreateCourseCommandResult>> CreateCourseAsync(string instructorId);
    Task<Result<string>> UpdateCourseStatusAsync(Guid courseId, string instructorId, CourseBasicInfoRequest status);
    Task<Result<CourseDraft>> GetCourseDraftAsync(Guid courseId, string instructorId);
    Task<Result<string>> UpdateBasicInfoDraftAsync(Guid courseId, string instructorId, CourseBasicInfoRequest dto);
}