using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;


public class UpdateDraftBasicInfoHandler : IRequestHandler<UpdateDraftBasicInfoCommand, Result<UpdateCourseDraftStatusDto<string>>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    private readonly IMediaService _mediaService;
    private readonly IStorageService _storageService;
    private readonly IMapper _mapper;

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public UpdateDraftBasicInfoHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IMediaService mediaService, IStorageService storageService, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _mediaService = mediaService;
        _storageService = storageService;
        _mapper = mapper;
    }

    public async Task<Result<UpdateCourseDraftStatusDto<string>>> Handle(UpdateDraftBasicInfoCommand request, CancellationToken cancellationToken)
    {
        if (request.dto.CategoryId.HasValue)
        {
            var existsCategory = await _unitOfWork.Repository<Category>().AnyAsync(c => c.Id == request.dto.CategoryId.Value);

            if (!existsCategory)
            {
                return Result<UpdateCourseDraftStatusDto<string>>.Failure("Selected category does not exist.");
            }

            if (request.dto.SubCategoryId.HasValue)
            {
                var isValidSub = await _unitOfWork.Repository<Category>().AnyAsync(c => c.Id == request.dto.SubCategoryId.Value && c.ParentCategoryId == request.dto.CategoryId.Value);
                if (!isValidSub)
                {
                    return Result<UpdateCourseDraftStatusDto<string>>.Failure("Selected subcategory does not exist or does not belong to the selected category.");
                }
            }
        }
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.CourseId == request.CourseId && d.InstructorId == _identityService.GetUserId());

        if (draft == null)
        {
            return Result<UpdateCourseDraftStatusDto<string>>.Failure("Course draft not found or you don't have permission.");
        }

        var courseDto = string.IsNullOrWhiteSpace(draft.ContentJson)
            ? new CourseDto()
            : JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions) ?? new CourseDto();

        CourseBasicInfoDto basicInfo = _mapper.Map<CourseBasicInfoDto>(request.dto);
        bool needUpdateKey = courseDto.BasicInfo?.ThumbnailKey != request.dto.ThumbnailKey;
        if (needUpdateKey)
        {
            bool existingThumbnailKey = !string.IsNullOrEmpty(courseDto.BasicInfo?.ThumbnailKey) && await _storageService.ObjectExistsAsync("images", courseDto.BasicInfo.ThumbnailKey);
            if (existingThumbnailKey)
            {
                await _storageService.DeleteObjectAsync("images", courseDto.BasicInfo!.ThumbnailKey!);
                courseDto.BasicInfo.ThumbnailKey = request.dto.ThumbnailKey;
            }
        }



        courseDto.BasicInfo = basicInfo;

        draft.ContentJson = JsonSerializer.Serialize(courseDto, _jsonOptions);
        draft.UpdatedAt = DateTime.UtcNow;

        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == draft.CourseId);



        //Khóa học đã publish không cập nhật liền mà phải đợi bấm nút publish(tượng trưng cho update) giảng viên không đc update khóa học liên tục.
        if (course!.Status != CourseStatus.Published)
        {
            course!.Title = basicInfo.Title;
            course!.ThumbnailKey = basicInfo.ThumbnailKey;
        }


        await _unitOfWork.SaveChangesAsync();
        return Result<UpdateCourseDraftStatusDto<string>>.Success(new UpdateCourseDraftStatusDto<string>(true, "Course basic info updated successfully."));
    }

}