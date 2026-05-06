using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Lectures.Commands.MarkLectureComplete;

public record MarkLectureCompleteCommand(long LectureId) : IRequest<Result<bool>>;

public class MarkLectureCompleteHandler : IRequestHandler<MarkLectureCompleteCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IJobService _jobService;

    public MarkLectureCompleteHandler(IUnitOfWork unitOfWork, IIdentityService identityService, IJobService jobService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _jobService = jobService;
    }

    public async Task<Result<bool>> Handle(MarkLectureCompleteCommand request, CancellationToken cancellationToken)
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

        // 3. Get or create progress record
        var progress = await _unitOfWork.Repository<LessonProgress>().FirstOrDefaultAsync(
            p => p.UserId == userId && p.LectureId == request.LectureId);

        if (progress == null)
        {
            progress = new LessonProgress
            {
                UserId = userId,
                LectureId = request.LectureId,
                EnrollmentId = enrollment.Id,
                WatchedDuration = 0,
                LastPosition = 0,
                IsCompleted = true,
                CompletedAt = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            };
            _unitOfWork.Repository<LessonProgress>().Add(progress);
        }
        else if (!progress.IsCompleted)
        {
            progress.IsCompleted = true;
            progress.CompletedAt = DateTime.UtcNow;
            progress.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Repository<LessonProgress>().Update(progress);
        }
        else
        {
            // Already completed
            return Result<bool>.Success(true);
        }

        // 4. Check if all lectures in the course are now completed
        var allLectures = await _unitOfWork.Repository<Lecture>()
            .GetAllAsync(l => l.CourseId == lecture.CourseId, null, cancellationToken);
        var totalLectures = allLectures.Count;

        if (totalLectures > 0)
        {
            var lectureIds = allLectures.Select(l => l.Id).ToList();
            var completedCount = await _unitOfWork.Repository<LessonProgress>()
                .CountAsync(p => p.UserId == userId
                    && p.IsCompleted
                    && lectureIds.Contains(p.LectureId));

            // +1 for the current one being marked (if it was new, it's not in DB yet)
            var effectiveCompleted = progress.Id == 0 ? completedCount + 1 : completedCount;

            if (effectiveCompleted >= totalLectures && enrollment.CompletedAt == null)
            {
                enrollment.CompletedAt = DateTime.UtcNow;
                _unitOfWork.Repository<Enrollment>().Update(enrollment);
                
                // Trigger certificate generation via Hangfire
                _jobService.Enqueue<ICertificateService>(s => s.TryIssueCertificateAsync(userId, lecture.CourseId));
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<bool>.Success(true);
    }
}

