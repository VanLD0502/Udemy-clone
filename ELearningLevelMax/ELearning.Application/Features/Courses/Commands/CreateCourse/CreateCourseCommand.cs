using ELearning.Application.Common;

using MediatR;

namespace ELearning.Application.Features.Courses.Commands.CreateCourse;

public record CreateCourseCommand(string Title, int? CategoryId) : IRequest<Result<string>>;

