using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using ELearning.Domain.Enums;
using ELearning.Models.Entities.Courses;
using MediatR;

namespace ELearning.Application.Features.Enrollments.Commands;

public record EnrollCourseCommand(long OrderId) : IRequest<Result<string>>;

public class EnrollCourseHandler : IRequestHandler<EnrollCourseCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly INotificationService _notificationService;
    private readonly IEmailService _emailService;
    private readonly IIdentityService _identityService;

    public EnrollCourseHandler(IUnitOfWork unitOfWork, INotificationService notificationService, IEmailService emailService, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _notificationService = notificationService;
        _emailService = emailService;
        _identityService = identityService;
    }

    public async Task<Result<string>> Handle(EnrollCourseCommand request, CancellationToken cancellationToken)
    {
        await _unitOfWork.BeginTransactionAsync(cancellationToken);
        try
        {
            var existingEnrollment = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => e.OrderId == request.OrderId);
            if (existingEnrollment)
            {
                await _unitOfWork.RollbackAsync(cancellationToken);
                return Result<string>.Success("Webhook đã được xử lý trước đó.");
            }

            // Tối ưu: Không Include(User) ở đây để tránh join bảng lớn
            var order = await _unitOfWork.Repository<Order>().GetByIdAsync(request.OrderId);
            if (order == null)
            {
                await _unitOfWork.RollbackAsync(cancellationToken);
                return Result<string>.Failure("Đơn hàng không tồn tại");
            }

            var userId = order.UserId;
            var orderItems = await _unitOfWork.Repository<OrderItem>().GetAllAsync(oi => oi.OrderId == request.OrderId, includes: oi => oi.Course);

            if (!orderItems.Any())
            {
                await _unitOfWork.RollbackAsync(cancellationToken);
                return Result<string>.Failure("Đơn hàng trống");
            }

            // 1. Ghi danh
            foreach (var item in orderItems)
            {
                _unitOfWork.Repository<Enrollment>().Add(new Enrollment 
                { 
                    OrderId = request.OrderId, 
                    UserId = userId, 
                    CourseId = item.CourseId 
                });
            }

            // 2. Xóa giỏ hàng
            var courseIds = orderItems.Select(oi => oi.CourseId).ToList();
            var cart = await _unitOfWork.Repository<Cart>().FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart != null)
            {
                var cartItemsToDelete = await _unitOfWork.Repository<CartItem>().GetAllAsync(ci => ci.CartId == cart.Id && courseIds.Contains(ci.CourseId));
                if (cartItemsToDelete.Any())
                {
                    _unitOfWork.Repository<CartItem>().RemoveRange(cartItemsToDelete);
                }
            }

            // 3. Tạo thông báo hệ thống (Quả chuông)
            foreach (var item in orderItems)
            {
                var notification = new Notification
                {
                    UserId = userId,
                    TargetId = item.CourseId,
                    Type = NotificationType.Enrollment,
                    Title = "Ghi danh thành công",
                    Message = $"Bạn đã ghi danh thành công vào khóa học {item.Course.Title}. Chúc bạn học tốt!",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };
                _unitOfWork.Repository<Notification>().Add(notification);
            }

            await _unitOfWork.SaveChangesAsync(cancellationToken);
            await _unitOfWork.CommitAsync(cancellationToken);

            // 4. Phát SignalR Real-time
            try
            {
                await _notificationService.NotifyCartUpdatedAsync(userId.ToString());
                await _notificationService.NotifyNewNotificationAsync(userId.ToString());
            }
            catch (Exception ex)
            {
                Console.WriteLine($"SignalR Error: {ex.Message}");
            }

            // 5. Gửi Email thông báo (Lấy Email/UserName từ service để tối ưu performance)
            try
            {
                var userName = await _identityService.GetUserNameByIdAsync(userId);
                if (!string.IsNullOrEmpty(userName))
                {
                    var courseTitles = orderItems.Select(oi => oi.Course.Title).ToList();
                    await _emailService.SendEnrollmentEmailAsync(userName, userName, courseTitles);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Email Error: {ex.Message}");
            }

            return Result<string>.Success("Ghi danh thành công!");
        }
        catch (Exception ex)
        {
            await _unitOfWork.RollbackAsync(cancellationToken);
            if (ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx && (sqlEx.Number == 2627 || sqlEx.Number == 2601))
            {
                return Result<string>.Success("Học viên đã được ghi danh bởi tiến trình khác.");
            }
            throw;
        }
    }
}