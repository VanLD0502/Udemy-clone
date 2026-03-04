

using ELearning.Application.Common;
using ELearning.Application.Features.Courses.Commands.SubmitCourseDraft;
using ELearning.Application.Features.Courses.PublishCourseHandler;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Courses.Commands.ApproveCourseDraft;

public record ApproveCourseDraftCommand(Guid CourseDraftId) : IRequest<Result<string>>;

public class ApproveCourseDraftHandler : IRequestHandler<ApproveCourseDraftCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public ApproveCourseDraftHandler(IUnitOfWork unitOfWork, IMediator mediator)
    {
        _unitOfWork = unitOfWork;
        _mediator = mediator;
    }

    public async Task<Result<string>> Handle(ApproveCourseDraftCommand request, CancellationToken cancellationToken)
    {
        // 1. Kiểm tra logic TRƯỚC khi mở Transaction để tránh giữ kết nối DB quá lâu
        var draft = await _unitOfWork.Repository<CourseDraft>()
            .FirstOrDefaultAsync(d => d.Id == request.CourseDraftId);

        if (draft == null) return Result<string>.Failure("Course draft not found.");
        if (draft.Status != CourseDraftStatus.PendingReview)
            return Result<string>.Failure("Only drafts in 'PendingReview' status can be approved.");

        var review = await _unitOfWork.Repository<CourseReview>()
            .FirstOrDefaultAsync(r => r.CourseDraftId == request.CourseDraftId,
                                 orderBy: q => q.OrderByDescending(r => r.CreatedAt));

        if (review == null) return Result<string>.Failure("Course review not found.");
        if (review.Status != ReviewStatus.Pending)
            return Result<string>.Failure("Only reviews in 'Pending' status can be approved.");

        // 2. Bắt đầu Transaction cho các thao tác thay đổi dữ liệu
        await _unitOfWork.BeginTransactionAsync();

        try
        {
            // Cập nhật trạng thái
            review.Status = ReviewStatus.Approved;
            review.UpdatedAt = DateTime.UtcNow;
            draft.Status = CourseDraftStatus.Approved;
            draft.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.SaveChangesAsync();

            // Bắn event để Publish Course (vẫn nằm trong transaction này)
            await _mediator.Publish(new CourseApprovedEvent(draft.Id), cancellationToken);

            // Mọi thứ ok thì chốt đơn
            await _unitOfWork.CommitAsync();

            return Result<string>.Success("Course draft approved successfully.");
        }
        catch (Exception ex)
        {
            // Nếu Publish lỗi hoặc SaveChanges lỗi, rollback toàn bộ
            await _unitOfWork.RollbackAsync();
            // Log lỗi ex ở đây...
            return Result<string>.Failure($"An error occurred during approval: {ex.Message}");
        }
    }
}