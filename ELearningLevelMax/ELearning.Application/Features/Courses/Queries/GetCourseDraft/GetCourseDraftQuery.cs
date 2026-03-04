using ELearning.Application.Common;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCourseDraft;

public sealed record GetDraftCourseQuery(Guid CourseId) : IRequest<Result<string>>;