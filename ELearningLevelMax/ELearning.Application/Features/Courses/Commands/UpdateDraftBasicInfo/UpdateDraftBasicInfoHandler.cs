using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;


public class UpdateDraftBasicInfoHandler : IRequestHandler<UpdateDraftBasicInfoCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    private readonly IMediaService _mediaService;

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public UpdateDraftBasicInfoHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IMediaService mediaService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _mediaService = mediaService;
    }

    public async Task<Result<string>> Handle(UpdateDraftBasicInfoCommand request, CancellationToken cancellationToken)
    {
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.CourseId == request.CourseId && d.InstructorId == _identityService.GetUserId());

        if (draft == null)
        {
            return Result<string>.Failure("Course draft not found or you don't have permission.");
        }

        var courseDto = string.IsNullOrWhiteSpace(draft.ContentJson)
            ? new CourseDto()
            : JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions) ?? new CourseDto();

        CourseBasicInfoDto basicInfo = Mapster.TypeAdapter.Adapt<CourseBasicInfoRequest, CourseBasicInfoDto>(request.dto);

        if (request.dto.Thumbnail != null)
        {
            // Upload thumbnail to Cloudinary
            var uploadResult = await _mediaService.UploadTmpImageAsync(request.dto.Thumbnail, "course-thumbnails");
            basicInfo.ThumbnailUrl = uploadResult.SecureUrl.ToString();
            basicInfo.ThumbnailPublicId = uploadResult.PublicId;
        }
        else
        {
            Console.WriteLine("No thumbnail provided.");
        }

        courseDto.BasicInfo = basicInfo;

        draft.ContentJson = JsonSerializer.Serialize(courseDto, _jsonOptions);
        draft.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync();
        return Result<string>.Success("Course basic info updated successfully.");
    }

}