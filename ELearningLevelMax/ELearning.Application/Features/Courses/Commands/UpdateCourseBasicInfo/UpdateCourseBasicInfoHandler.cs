using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;


public class UpdateCourseBasicInfoHandler : IRequestHandler<UpdateCourseBasicInfoCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    private readonly IAssetService _mediaService;
    private readonly IStorageService _storageService;
    private readonly IMapper _mapper;

    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public UpdateCourseBasicInfoHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IAssetService mediaService, IStorageService storageService, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _mediaService = mediaService;
        _storageService = storageService;
        _mapper = mapper;
    }

    public async Task<Result<string>> Handle(UpdateCourseBasicInfoCommand request, CancellationToken cancellationToken)
    {
        Console.WriteLine($"request.title: {request.Dto.Title}");
        try
        {
            var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);
            if (course == null)
            {
                return Result<string>.Failure("Course not found.");
            }

            if (course.IsUnderActiveMaintenance())
            {
                return Result<string>.Failure("Khóa học đang bảo trì, không thể cập nhật thông tin lúc này.");
            }

            if (course.InstructorId != _identityService.GetUserId())
            {
                return Result<string>.Failure("You are not authorized to update this course.", StatusCode.Unauthorized);
            }


            if (request.Dto.CategoryId.HasValue)
            {
                var existsCategory = await _unitOfWork.Repository<Category>().AnyAsync(c => c.Id == request.Dto.CategoryId.Value);

                if (!existsCategory)
                {
                    return Result<string>.Failure("Selected category does not exist.");
                }

                if (request.Dto.SubCategoryId.HasValue)
                {
                    var isValidSub = await _unitOfWork.Repository<Category>().AnyAsync(c => c.Id == request.Dto.SubCategoryId.Value && c.ParentCategoryId == request.Dto.CategoryId.Value);
                    if (!isValidSub)
                    {
                        return Result<string>.Failure("Selected subcategory does not exist or does not belong to the selected category.");
                    }
                }
            }



            bool needUpdateKey = course.ThumbnailKey != request.Dto.ThumbnailKey;
            if (needUpdateKey)
            {
                bool existingThumbnailKey = !string.IsNullOrEmpty(request.Dto.ThumbnailKey) && await _storageService.ObjectExistsAsync("images", request.Dto.ThumbnailKey);
                if (existingThumbnailKey)
                {
                    course.ThumbnailKey = request.Dto.ThumbnailKey;
                }
            }

            // Kiểm tra PromoVideoAssetId nếu có thay đổi
            if (request.Dto.PromoVideoAssetId.HasValue && course.PromoVideoAssetId != request.Dto.PromoVideoAssetId)
            {
                var assetExists = await _unitOfWork.Repository<Asset>().AnyAsync(a =>
                    a.Id == request.Dto.PromoVideoAssetId.Value &&
                    a.UserId == _identityService.GetUserId());

                if (!assetExists)
                {
                    return Result<string>.Failure("Video giới thiệu không hợp lệ hoặc không thuộc quyền sở hữu của bạn.");
                }
            }

            // Cập nhật Topic
            if (request.Dto.TopicIds != null && request.Dto.TopicIds.Any())
            {
                if (request.Dto.TopicIds.Count > 4)
                {
                    return Result<string>.Failure("A course can have a maximum of 4 topics.");
                }

                if (!request.Dto.PrimaryTopicId.HasValue || !request.Dto.TopicIds.Contains(request.Dto.PrimaryTopicId.Value))
                {
                    return Result<string>.Failure("A valid primary topic must be designated among the selected topics.");
                }

                // Lấy tất cả topics cũ và xóa đi
                var existingCourseTopics = await _unitOfWork.Repository<CourseTopic>().GetAllAsync(ct => ct.CourseId == course.Id);
                _unitOfWork.Repository<CourseTopic>().RemoveRange(existingCourseTopics);

                // Thêm topics mới
                foreach (var topicId in request.Dto.TopicIds)
                {
                    _unitOfWork.Repository<CourseTopic>().Add(new CourseTopic
                    {
                        CourseId = course.Id,
                        TopicId = topicId,
                        IsPrimary = topicId == request.Dto.PrimaryTopicId.Value
                    });
                }
            }

            _mapper.Map(request.Dto, course);
            await _unitOfWork.SaveChangesAsync();
            return Result<string>.Success("Course basic info updated successfully.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error updating course basic info: {ex.Message}");
            return Result<string>.Failure("An error occurred while updating course basic info.");
        }
    }
}
