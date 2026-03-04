using ELearning.Application.Common;
using ELearning.Application.DTOs;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.CreateCourse;

public record CreateCourseCommand : IRequest<Result<CreateCourseCommandResult>>;