

using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Lessons.Commands.AddNewLesson;

public record AddNewLessonCommand(Guid CourseId, string Title) : IRequest<Result<LessonDto>>;

public class AddNewLessonHandler : IRequestHandler<AddNewLessonCommand, Result<LessonDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICoursePermissionService _coursePermissionService;

    public AddNewLessonHandler(IUnitOfWork unitOfWork, ICoursePermissionService coursePermissionService)
    {
        _unitOfWork = unitOfWork;
        _coursePermissionService = coursePermissionService;

    }
    public async Task<Result<LessonDto>> Handle(AddNewLessonCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var courseResult = await _coursePermissionService.EnsureInstructorCourse(request.CourseId);

            if (!courseResult.IsSuccess)
                return Result<LessonDto>.Failure(courseResult.Message);


            var newLesson = new Lesson
            {
                Id = Guid.NewGuid(),
                Title = request.Title,
                CourseId = request.CourseId,
            };

            _unitOfWork.Repository<Lesson>().Add(newLesson);
            var draft = await _unitOfWork.Repository<CourseDraft>()
                    .FirstOrDefaultAsync(cd => cd.CourseId == request.CourseId);

            if (draft == null)
                return Result<LessonDto>.Failure("Không tìm thấy bản nháp khóa học.");

            CourseDto courseDto;
            if (!string.IsNullOrWhiteSpace(draft.ContentJson))
            {
                courseDto = JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, Helper.JsonOptions) ?? new CourseDto();
            }
            else
            {
                courseDto = new CourseDto();
            }

            if (courseDto.Curriculum == null)
            {
                courseDto.Curriculum = new List<CurriculumItemDto>();
            }

            courseDto.Curriculum.Add(new CurriculumItemDto
            {
                Id = newLesson.Id,
                Class = "lesson"
            });

            draft.ContentJson = JsonSerializer.Serialize(courseDto, Helper.JsonOptions);

            await _unitOfWork.SaveChangesAsync();
            return Result<LessonDto>.Success(new LessonDto
            {
                Id = newLesson.Id,
                Title = newLesson.Title
            });
        }
        catch (Exception ex)
        {
            return Result<LessonDto>.Failure($"Error adding lesson: {ex.Message}");
        }
    }
}

