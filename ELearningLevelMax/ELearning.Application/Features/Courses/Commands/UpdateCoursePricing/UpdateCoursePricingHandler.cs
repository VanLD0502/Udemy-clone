using System.Security.Principal;
using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCoursePricing;

public record UpdateCoursePricingCommand(CoursePricingDto dto, Guid CourseId) : IRequest<Result<string>>;


public class UpdateCoursePricingCommandHandler : IRequestHandler<UpdateCoursePricingCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    public UpdateCoursePricingCommandHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public async Task<Result<string>> Handle(UpdateCoursePricingCommand request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();
        var draft = await _unitOfWork.Repository<CourseDraft>().FirstOrDefaultAsync(c => c.CourseId == request.CourseId && c.InstructorId == instructorId);
        if (draft == null)
        {
            return Result<string>.Failure("Course draft not found.");
        }

        var courseDto = string.IsNullOrWhiteSpace(draft.ContentJson)
            ? new CourseDto()
            : JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions) ?? new CourseDto();

        courseDto.Pricing = request.dto;
        draft.ContentJson = JsonSerializer.Serialize(courseDto, _jsonOptions);

        draft.UpdatedAt = DateTime.UtcNow;
        _unitOfWork.Repository<CourseDraft>().Update(draft);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<string>.Success("Course pricing updated successfully.");
    }
}