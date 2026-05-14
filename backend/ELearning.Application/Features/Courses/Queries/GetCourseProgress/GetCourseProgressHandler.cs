using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Courses.Queries.GetCourseProgress;

public record GetCourseProgressQuery(long CourseId) : IRequest<Result<CourseProgressDto>>;

public class GetCourseProgressHandler : IRequestHandler<GetCourseProgressQuery, Result<CourseProgressDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;

    public GetCourseProgressHandler(IUnitOfWork unitOfWork, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
    }

    public async Task<Result<CourseProgressDto>> Handle(GetCourseProgressQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
        if (course == null) return Result<CourseProgressDto>.Failure("Course not found");
        if (course.IsUnderActiveMaintenance()) return Result<CourseProgressDto>.Failure("Khóa học đang trong quá trình nâng cấp hệ thống. Vui lòng quay lại sau.");

        // 1. Check enrollment
        var enrollment = await _unitOfWork.Repository<Enrollment>().FirstOrDefaultAsync(
            e => e.CourseId == request.CourseId && e.UserId == userId);
        if (enrollment == null)
            return Result<CourseProgressDto>.Failure("You are not enrolled in this course.");

        // 2. Get all lectures in the course
        var allLectures = await _unitOfWork.Repository<Lecture>()
            .GetAllAsync(l => l.CourseId == request.CourseId, null, cancellationToken);

        var lectureIds = allLectures.Select(l => l.Id).ToList();

        // 3. Get all progress records for these lectures
        var progressRecords = await _unitOfWork.Repository<LessonProgress>()
            .GetAllAsync(p => p.UserId == userId && lectureIds.Contains(p.LectureId), null, cancellationToken);

        var progressDict = progressRecords.ToDictionary(p => p.LectureId, p => p);

        // 4. Map to DTOs
        var lectureDtos = allLectures.Select(l =>
        {
            progressDict.TryGetValue(l.Id, out var progress);
            return new LectureProgressDto
            {
                LectureId = l.Id,
                LectureTitle = l.Title,
                LectureDuration = l.Duration,
                IsCompleted = progress?.IsCompleted ?? false,
                WatchedDuration = progress?.WatchedDuration ?? 0,
                LastPosition = progress?.LastPosition ?? 0
            };
        }).ToList();

        var completedCount = lectureDtos.Count(l => l.IsCompleted);
        var totalLectures = lectureDtos.Count;

        var dto = new CourseProgressDto
        {
            CourseId = request.CourseId,
            TotalLectures = totalLectures,
            CompletedLectures = completedCount,
            ProgressPercent = totalLectures > 0
                ? Math.Round((double)completedCount / totalLectures * 100, 1)
                : 0,
            CourseCompletedAt = enrollment.CompletedAt,
            Lectures = lectureDtos
        };

        return Result<CourseProgressDto>.Success(dto);
    }
}

