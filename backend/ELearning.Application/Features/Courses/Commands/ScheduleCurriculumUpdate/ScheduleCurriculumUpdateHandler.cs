using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.ScheduleCurriculumUpdate;

public record ScheduleCurriculumUpdateCommand(long CourseId, DateTime StartTime) : IRequest<Result<string>>;

public class ScheduleCurriculumUpdateHandler : IRequestHandler<ScheduleCurriculumUpdateCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IJobService _jobService;
    private readonly INotificationService _notificationService;

    public ScheduleCurriculumUpdateHandler(IUnitOfWork unitOfWork, IJobService jobService, INotificationService notificationService)
    {
        _unitOfWork = unitOfWork;
        _jobService = jobService;
        _notificationService = notificationService;
    }

    public async Task<Result<string>> Handle(ScheduleCurriculumUpdateCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.CourseRepository.FirstOrDefaultAsync(c => c.Id == request.CourseId);
        if (course == null) return Result<string>.Failure("Course not found.");

        // Constraint: At least 3 days between updates
        if (course.LastCurriculumUpdateAt.HasValue && course.LastCurriculumUpdateAt.Value.AddDays(3) > DateTime.UtcNow)
        {
            var remaining = course.LastCurriculumUpdateAt.Value.AddDays(3) - DateTime.UtcNow;
            return Result<string>.Failure($"Bạn chỉ có thể cập nhật giáo trình sau 3 ngày kể từ lần cập nhật cuối. Vui lòng thử lại sau {remaining.Days} ngày {remaining.Hours} giờ.");
        }

        // Validate time: at least 12 hours from now
        if (request.StartTime < DateTime.UtcNow.AddHours(12))
        {
            return Result<string>.Failure("Thời gian bắt đầu bảo trì phải cách hiện tại ít nhất 12 giờ.");
        }

        course.MaintenanceStartTime = request.StartTime;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Notify students enrolled in this course (Offload to Background Job for performance)
        _jobService.Enqueue(() => _notificationService.SendMaintenanceNotificationsAsync(
            request.CourseId, 
            "Lịch bảo trì giáo trình", 
            $"Khóa học '{course.Title}' sẽ được bảo trì và cập nhật vào lúc {request.StartTime:dd/MM/yyyy HH:mm}. Khóa học sẽ tạm khóa cho đến khi quá trình cập nhật hoàn tất.",
            $"/course/{course.Slug}"
        ));

        // Schedule SignalR broadcast for Start of maintenance
        var delayToStart = request.StartTime - DateTime.UtcNow;
        _jobService.Schedule(() => _notificationService.NotifyCourseMaintenanceAsync(course.Id, "Khóa học đang bắt đầu bảo trì.", "START"), delayToStart);

        // Schedule Finish task (24 hours after StartTime as a safety buffer for processing)
        var delayToFinish = delayToStart.Add(TimeSpan.FromDays(1));
        _jobService.Schedule<ScheduleCurriculumUpdateHandler>(x => x.FinalizeMaintenance(course.Id), delayToFinish);

        return Result<string>.Success($"Đã lập lịch bảo trì cho khóa học '{course.Title}' vào lúc {request.StartTime:dd/MM/yyyy HH:mm}.");
    }

    // This method will be called by Hangfire
    public async Task FinalizeMaintenance(long courseId)
    {
        var course = await _unitOfWork.CourseRepository.FirstOrDefaultAsync(c => c.Id == courseId);
        if (course == null) return;

        // Apply changes: set IsPendingUpdate = false for all curriculum indexes of this course
        var indexes = await _unitOfWork.Repository<CurriculumIndex>().GetAllAsync(i => i.CourseId == courseId && i.IsPendingUpdate);
        foreach (var item in indexes)
        {
            item.IsPendingUpdate = false;
            _unitOfWork.Repository<CurriculumIndex>().Update(item);
        }

        // Unlock course and record update time
        course.MaintenanceStartTime = null;
        course.LastCurriculumUpdateAt = DateTime.UtcNow;
        _unitOfWork.CourseRepository.Update(course);

        await _unitOfWork.SaveChangesAsync();

        // Notify students that maintenance is complete (Using Bulk Notification)
        await _notificationService.SendMaintenanceNotificationsAsync(
            courseId,
            "Cập nhật hoàn tất",
            $"Khóa học '{course.Title}' đã hoàn tất bảo trì và cập nhật giáo trình mới. Bạn có thể tiếp tục học ngay bây giờ.",
            $"/course/{course.Slug}"
        );

        // SignalR broadcast for End of maintenance
        await _notificationService.NotifyCourseMaintenanceAsync(course.Id, "Bảo trì hoàn tất.", "END");
    }
}
