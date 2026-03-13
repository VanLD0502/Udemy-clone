

using System.Security;
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCurriculumItems;

public record GetCurriculumQuery(Guid CourseId) : IRequest<Result<CourseCurriculumDto>>;

public class GetCurriculumHandler : IRequestHandler<GetCurriculumQuery, Result<CourseCurriculumDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICoursePermissionService _coursePermissionService;

    public GetCurriculumHandler(IUnitOfWork unitOfWork, ICoursePermissionService coursePermissionService)
    {
        _unitOfWork = unitOfWork;
        _coursePermissionService = coursePermissionService;

    }
    public async Task<Result<CourseCurriculumDto>> Handle(GetCurriculumQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var courseResult = await _coursePermissionService.EnsureInstructorCourse(request.CourseId);

            if (!courseResult.IsSuccess)
            {
                return Result<CourseCurriculumDto>.Failure(courseResult.Message);
            }
            var lessons = await _unitOfWork.Repository<Lesson>().GetAllAsync(l => l.CourseId == request.CourseId, cancellationToken: cancellationToken);

            var lessonDict = lessons.ToDictionary(
                    l => l.Id,
                    l => new LessonDto
                    {
                        Id = l.Id,
                        Title = l.Title
                    }
                );
            var sections = await _unitOfWork.Repository<CourseSection>().GetAllAsync(s => s.CourseId == request.CourseId, cancellationToken: cancellationToken);

            var sectionDict = sections.ToDictionary(
                    s => s.Id,
                    s => new SectionDto
                    {
                        Id = s.Id,
                        Title = s.Title
                    }
                );

            var draft = await _unitOfWork.Repository<CourseDraft>().FirstOrDefaultAsync(cd => cd.CourseId == request.CourseId);

            var courseDto = !string.IsNullOrEmpty(draft?.ContentJson) ? System.Text.Json.JsonSerializer.Deserialize<CourseDto>(draft!.ContentJson, Helper.JsonOptions) : new CourseDto() ?? new CourseDto();

            var curriculum = courseDto!.Curriculum ?? new List<CurriculumItemDto>();

            return Result<CourseCurriculumDto>.Success(new CourseCurriculumDto
            {
                LessonDict = lessonDict,
                SectionDict = sectionDict,
                CurriculumItems = curriculum!
            });
        }
        catch (SecurityException ex)
        {
            return Result<CourseCurriculumDto>.Failure(ex.Message);
        }

    }

}