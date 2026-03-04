using ELearning.Application.Common;
using ELearning.Application.DTOs;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseCurriculum;

public sealed record UpdateCourseCurriculumCommand(Guid CourseId, List<SectionDto> Sections) : IRequest<Result<string>>;