using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Lectures.Commands.UpdateLectureProgress;

public record UpdateLectureProgressCommand(
    long LectureId,
    long WatchedDuration,   // milliseconds
    long LastPosition       // milliseconds
) : IRequest<Result<bool>>;

public class UpdateLectureProgressHandler : IRequestHandler<UpdateLectureProgressCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IJobService _jobService;

    public UpdateLectureProgressHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IJobService jobService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _jobService = jobService;
    }

    public async Task<Result<bool>> Handle(UpdateLectureProgressCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        // 1. Get Lecture
        var lecture = await _unitOfWork.Repository<Lecture>().GetByIdAsync(request.LectureId, cancellationToken);
        if (lecture == null)
            return Result<bool>.Failure("Lecture not found");

        // 2. Get Enrollment
        var enrollment = await _unitOfWork.Repository<Enrollment>().FirstOrDefaultAsync(
            e => e.CourseId == lecture.CourseId && e.UserId == userId);
        if (enrollment == null)
            return Result<bool>.Failure("You are not enrolled in this course.");

        // 3. Upsert LessonProgress
        var progress = await _unitOfWork.Repository<LessonProgress>().FirstOrDefaultAsync(
            p => p.UserId == userId && p.LectureId == request.LectureId);

        if (progress == null)
        {
            progress = new LessonProgress
            {
                UserId = userId,
                LectureId = request.LectureId,
                EnrollmentId = enrollment.Id,
                WatchedDuration = request.WatchedDuration,
                LastPosition = request.LastPosition,
                IsCompleted = false,
                CreatedAt = DateTime.UtcNow
            };
            _unitOfWork.Repository<LessonProgress>().Add(progress);
        }
        else
        {
            // Only update if new values are greater (prevent rewinding from losing progress)
            if (request.WatchedDuration > progress.WatchedDuration)
                progress.WatchedDuration = request.WatchedDuration;

            progress.LastPosition = request.LastPosition;
            progress.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<LessonProgress>().Update(progress);
        }

        // 4. Auto-complete if watched >= 90% of lecture duration
        if (!progress.IsCompleted && lecture.Duration > 0)
        {
            var watchedMs = progress.WatchedDuration;
            var lectureDurationMs = lecture.Duration; // Duration is already in ms or seconds depending on system
            
            // If Duration is in seconds, convert to ms for comparison
            var thresholdMs = (long)(lectureDurationMs * 0.9);
            if (watchedMs >= thresholdMs)
            {
                progress.IsCompleted = true;
                progress.CompletedAt = DateTime.UtcNow;

                // Check if all lectures in the course are completed
                await CheckAndCompleteCourse(lecture.CourseId, userId, enrollment, cancellationToken);
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<bool>.Success(true);
    }

    private async Task CheckAndCompleteCourse(long courseId, long userId, Enrollment enrollment, CancellationToken cancellationToken)
    {
        // Get total lecture count for the course
        var allLectures = await _unitOfWork.Repository<Lecture>()
            .GetAllAsync(l => l.CourseId == courseId, null, cancellationToken);
        var totalLectures = allLectures.Count;

        if (totalLectures == 0) return;

        // Get completed lecture count
        var completedCount = await _unitOfWork.Repository<LessonProgress>()
            .CountAsync(p => p.UserId == userId 
                && p.IsCompleted 
                && allLectures.Select(l => l.Id).Contains(p.LectureId));

        // +1 because the current lecture is being marked complete but not yet saved
            if (completedCount + 1 >= totalLectures)
        {
            enrollment.CompletedAt = DateTime.UtcNow;
            _unitOfWork.Repository<Enrollment>().Update(enrollment);

            // Trigger certificate generation via Hangfire
            _jobService.Enqueue<ICertificateService>(s => s.TryIssueCertificateAsync(userId, courseId));
        }
    }
}

