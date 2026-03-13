

using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
namespace ELearning.Application.Features.Courses.Commands.UpdateCurriculum;

public record UpdateCurriculumCommand(Guid CourseId, List<CurriculumItemDto> Curriculum) : IRequest<Result<string>>;

public class UpdateCurriculumHandler : IRequestHandler<UpdateCurriculumCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICoursePermissionService _coursePermissionService;
    public UpdateCurriculumHandler(IUnitOfWork unitOfWork, ICoursePermissionService coursePermissionService)
    {
        _unitOfWork = unitOfWork;
        _coursePermissionService = coursePermissionService;

    }
    public async Task<Result<string>> Handle(UpdateCurriculumCommand request, CancellationToken cancellationToken)
    {
        if (request.Curriculum == null || !request.Curriculum.Any())
        {
            return Result<string>.Failure("Curriculum cannot be empty");
        }

        try
        {
            var courseResult = await _coursePermissionService.EnsureInstructorCourse(request.CourseId);

            if (!courseResult.IsSuccess)
            {
                return Result<string>.Failure(courseResult.Message);
            }

            //Validate curriculum;

            var sectionIds = request.Curriculum.Where(c => c.Class == "section").Select(c => c.Id).Distinct().ToList();
            var lessonIds = request.Curriculum.Where(c => c.Class == "lesson").Select(c => c.Id).Distinct().ToList();

            var validateSections = await _unitOfWork.Repository<CourseSection>().GetAllAsync(s => sectionIds.Contains(s.Id) && s.CourseId == request.CourseId, cancellationToken: cancellationToken);

            if (validateSections.Count() != sectionIds.Count())
            {
                return Result<string>.Failure("One or more sections are invalid");
            }

            var validateLessons = await _unitOfWork.Repository<Lesson>().GetAllAsync(l => lessonIds.Contains(l.Id) && l.CourseId == request.CourseId, cancellationToken: cancellationToken);
            if (validateLessons.Count() != lessonIds.Count())
            {
                return Result<string>.Failure("One or more lessons are invalid");
            }


            courseResult.Data!.Curriculum = JsonSerializer.Serialize(request.Curriculum, Helper.JsonOptions);

            _unitOfWork.Repository<Course>().Update(courseResult.Data);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return Result<string>.Success("Curriculum updated successfully");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure(ex.Message);
        }
    }
}
