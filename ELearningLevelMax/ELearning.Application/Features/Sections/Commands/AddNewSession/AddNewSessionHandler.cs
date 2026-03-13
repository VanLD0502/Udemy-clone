

using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;
namespace ELearning.Application.Features.Sections.Commands.AddNewSession;

public record AddNewSessionCommand(Guid CourseId, string Title) : IRequest<Result<SectionDto>>;


public class AddNewSessionHandler : IRequestHandler<AddNewSessionCommand, Result<SectionDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICoursePermissionService _coursePermissionService;
    public AddNewSessionHandler(IUnitOfWork unitOfWork, ICoursePermissionService coursePermissionService)
    {
        _unitOfWork = unitOfWork;
        _coursePermissionService = coursePermissionService;
    }
    public async Task<Result<SectionDto>> Handle(AddNewSessionCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var courseResult = await _coursePermissionService.EnsureInstructorCourse(request.CourseId);

            if (!courseResult.IsSuccess)
                return Result<SectionDto>.Failure(courseResult.Message);


            var newSession = new CourseSection
            {
                Id = Guid.NewGuid(),
                Title = request.Title,
                CourseId = request.CourseId,
            };

            _unitOfWork.Repository<CourseSection>().Add(newSession);


            var draft = await _unitOfWork.Repository<CourseDraft>()
                    .FirstOrDefaultAsync(cd => cd.CourseId == request.CourseId);

            if (draft == null)
                return Result<SectionDto>.Failure("Không tìm thấy bản nháp khóa học.");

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
                Id = newSession.Id,
                Class = "section"
            });

            draft.ContentJson = JsonSerializer.Serialize(courseDto, Helper.JsonOptions);

            await _unitOfWork.SaveChangesAsync();

            return Result<SectionDto>.Success(new SectionDto
            {
                Id = newSession.Id,
                Title = newSession.Title
            });
        }
        catch (Exception ex)
        {
            return Result<SectionDto>.Failure($"Error adding session: {ex.Message}");
        }
    }
}