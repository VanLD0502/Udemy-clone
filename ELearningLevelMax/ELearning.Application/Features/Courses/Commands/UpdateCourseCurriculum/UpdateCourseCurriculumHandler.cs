using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseCurriculum;

public class UpdateCourseCurriculumHandler : IRequestHandler<UpdateCourseCurriculumCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public UpdateCourseCurriculumHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<string>> Handle(UpdateCourseCurriculumCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var instructorId = _identityService.GetUserId();
            var draft = await _unitOfWork.Repository<CourseDraft>()
                .FirstOrDefaultAsync(d => d.CourseId == request.CourseId && d.InstructorId == instructorId);

            if (draft == null)
            {
                return Result<string>.Failure("Course draft not found or you don't have permission.");
            }

            var courseDto = string.IsNullOrWhiteSpace(draft.ContentJson)
                ? new CourseDto()
                : JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions) ?? new CourseDto();

            Console.WriteLine($"Received {request.Sections.Count} sections");
            // courseDto.Curriculum =  request.Sections;

            draft.ContentJson = JsonSerializer.Serialize(courseDto, _jsonOptions);
            draft.UpdatedAt = DateTime.UtcNow;
            await _unitOfWork.SaveChangesAsync();
            return Result<string>.Success("Course curriculum updated successfully.");
        }
        catch (Exception ex)
        {
            return Result<string>.Failure($"An error occurred while updating the curriculum: {ex.Message}");
        }
    }
}