using System.Text.Json;
using ELearning.Application.Common;
using ELearning.Application.Dtos;
using ELearning.Application.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;

namespace ELearning.Infrastructure.Services;

public class CourseService : ICourseService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediaService _cloudinaryService;
    // Khai báo options dùng chung để tiết kiệm tài nguyên và đồng bộ format
    private static readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public CourseService(IUnitOfWork unitOfWork, IMediaService cloudinaryService)
    {
        _unitOfWork = unitOfWork;
        _cloudinaryService = cloudinaryService;
    }
    #region Course Management
    public async Task<Result<CreateCourseCommandResult>> CreateCourseAsync(string instructorId)
    {
        await _unitOfWork.BeginTransactionAsync();
        try
        {
            var course = new Course
            {
                InstructorId = instructorId,
                Title = "No name",
                Status = CourseStatus.Draft
            };
            _unitOfWork.Repository<Course>().Add(course);
            await _unitOfWork.SaveChangesAsync();

            var draft = new CourseDraft
            {
                CourseId = course.Id,
                InstructorId = instructorId,
                ContentJson = "{}"
            };
            _unitOfWork.Repository<CourseDraft>().Add(draft);
            await _unitOfWork.SaveChangesAsync();

            await _unitOfWork.CommitAsync();
            return Result<CreateCourseCommandResult>.Success(new CreateCourseCommandResult { CourseId = course.Id, DraftId = draft.Id });
        }
        catch (Exception)
        {
            await _unitOfWork.RollbackAsync();
            return Result<CreateCourseCommandResult>.Failure("An error occurred while creating the course.");
        }
    }

    #endregion

    #region Course Draft Management

    public async Task<Result<CourseDraft>> GetCourseDraftAsync(Guid courseId, string instructorId)
    {
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.CourseId == courseId && d.InstructorId == instructorId);

        if (draft == null)
        {
            return Result<CourseDraft>.Failure("Course draft not found or you don't have permission.");
        }

        return Result<CourseDraft>.Success(draft);
    }
    public async Task<Result<string>> UpdateBasicInfoDraftAsync(Guid courseId, string instructorId, CourseBasicInfoRequest dto)
    {
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.CourseId == courseId && d.InstructorId == instructorId);

        if (draft == null)
        {
            return Result<string>.Failure("Course draft not found or you don't have permission.");
        }

        var courseDto = string.IsNullOrWhiteSpace(draft.ContentJson)
            ? new CourseDto()
            : JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions) ?? new CourseDto();

        CourseBasicInfoDto basicInfo = Mapster.TypeAdapter.Adapt<CourseBasicInfoRequest, CourseBasicInfoDto>(dto);

        // if (dto.Thumbnail != null)
        // {
        //     // Upload thumbnail to Cloudinary
        //     var uploadResult = await _cloudinaryService.UploadTmpImageAsync(dto.Thumbnail, "course-thumbnails");
        //     basicInfo.ThumbnailUrl = uploadResult.SecureUrl.ToString();
        //     basicInfo.ThumbnailPublicId = uploadResult.PublicId;
        // }
        // else
        // {
        //     Console.WriteLine("No thumbnail provided.");
        // }

        courseDto.BasicInfo = basicInfo;

        draft.ContentJson = JsonSerializer.Serialize(courseDto, _jsonOptions);
        draft.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync();
        return Result<string>.Success("Course basic info updated successfully.");
    }

    public async Task<Result<string>> UpdateCurriculumDraftAsync(Guid courseId, string instructorId, List<SectionDto> sections)
    {
        if (sections == null || !sections.Any())
        {
            return Result<string>.Failure("Curriculum sections cannot be empty.");
        }

        // var allMediaIds = sections
        //     .SelectMany(s => s.Lessons)
        //     .Select(l => l.MediaId)
        //     .ToHashSet();

        // if (allMediaIds.Any())
        // {
        //     var validMediaCount = await _unitOfWork.Repository<Media>()
        //         .AsNoTracking()
        //         .CountAsync(m => allMediaIds.Contains(m.Id) && m.OwnerId == instructorId);

        //     if (validMediaCount != allMediaIds.Count)
        //     {
        //         return ServiceResult<string>.Failure("Invalid media detected.");
        //     }
        // }


        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.CourseId == courseId && d.InstructorId == instructorId);

        if (draft == null)
        {
            return Result<string>.Failure("Course draft not found or you don't have permission.");
        }

        var courseDto = string.IsNullOrWhiteSpace(draft.ContentJson)
            ? new CourseDto()
            : JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions) ?? new CourseDto();

        // courseDto.Curriculum = sections;

        draft.ContentJson = JsonSerializer.Serialize(courseDto, _jsonOptions);
        draft.UpdatedAt = DateTime.UtcNow;
        await _unitOfWork.SaveChangesAsync();
        return Result<string>.Success("Course curriculum updated successfully.");
    }

    public Task<Result<string>> UpdateCourseStatusAsync(Guid courseId, string instructorId, CourseBasicInfoRequest status)
    {
        throw new NotImplementedException();
    }

    #endregion


}