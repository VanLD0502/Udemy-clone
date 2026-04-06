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
                bool existingThumbnailKey = !string.IsNullOrEmpty(course.ThumbnailKey) && await _storageService.ObjectExistsAsync("images", course.ThumbnailKey);
                if (existingThumbnailKey)
                {
                    course.ThumbnailKey = request.Dto.ThumbnailKey;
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