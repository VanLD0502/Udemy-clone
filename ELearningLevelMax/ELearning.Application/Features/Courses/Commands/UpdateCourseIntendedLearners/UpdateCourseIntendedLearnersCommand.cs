using ELearning.Application.Features.Courses.DTOs;
using ELearning.Application.Common;

using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseIntendedLearners;

public record UpdateCourseIntendedLearnersCommand(long CourseId, CourseIntendedLearnersRequest Dto) : IRequest<Result<string>>;




