using ELearning.Application.Common;
using ELearning.Application.DTOs.Course;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseIntendedLearners;

public record UpdateCourseIntendedLearnersCommand(long CourseId, CourseIntendedLearnersRequest Dto) : IRequest<Result<string>>;
