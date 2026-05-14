using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Entities.Cart;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Enrollments.Commands;

public record EnrollCourseCommand(long OrderId) : IRequest<Result<string>>;

public class EnrollCourseHandler : IRequestHandler<EnrollCourseCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly INotificationService _notificationService;
    private readonly IEmailService _emailService;
    private readonly IIdentityService _identityService;
    private readonly IInstructorRevenueService _revenueService;

    public EnrollCourseHandler(IUnitOfWork unitOfWork, INotificationService notificationService, IEmailService emailService, IIdentityService identityService, IInstructorRevenueService revenueService)
    {
        _unitOfWork = unitOfWork;
        _notificationService = notificationService;
        _emailService = emailService;
        _identityService = identityService;
        _revenueService = revenueService;
    }

    public async Task<Result<string>> Handle(EnrollCourseCommand request, CancellationToken cancellationToken)
    {
        await _unitOfWork.BeginTransactionAsync(cancellationToken);
        try
        {
            // 1. Khóa bi quan dòng Order để chống race condition
            var order = await _unitOfWork.OrderRepository.GetByIdWithUpdateLockAsync(request.OrderId, cancellationToken);
            
            if (order == null)
            {
                await _unitOfWork.RollbackAsync(cancellationToken);
                return Result<string>.Failure("Đơn hàng không tồn tại");
            }

            // 2. State Machine: Nếu đã hoàn tất hoặc đang xử lý thì không làm lại
            if (order.Status == OrderStatus.Completed || order.Status == OrderStatus.Processing)
            {
                await _unitOfWork.CommitAsync(cancellationToken);
                return Result<string>.Success("Đơn hàng đã được xử lý trước đó.");
            }

            // Đánh dấu đang xử lý
            order.Status = OrderStatus.Processing;
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            var userId = order.UserId;
            var orderItems = await _unitOfWork.Repository<OrderItem>().GetAllAsync(oi => oi.OrderId == request.OrderId, includes: oi => oi.Course);

            if (!orderItems.Any())
            {
                await _unitOfWork.RollbackAsync(cancellationToken);
                return Result<string>.Failure("Đơn hàng trống");
            }

            // 3. Ghi danh (Enrollment không cần quá dính líu đến Order nhưng vẫn lưu lại để Audit)
            foreach (var item in orderItems)
            {
                // Kiểm tra xem đã enroll chưa (phòng hờ)
                var alreadyEnrolled = await _unitOfWork.Repository<Enrollment>()
                    .AnyAsync(e => e.UserId == userId && e.CourseId == item.CourseId, cancellationToken);
                
                if (!alreadyEnrolled)
                {
                    _unitOfWork.Repository<Enrollment>().Add(new Enrollment
                    {
                        UserId = userId,
                        CourseId = item.CourseId,
                        OrderId = request.OrderId // Vẫn lưu để biết enroll này từ đơn hàng nào
                    });
                }
            }

            // Đánh dấu hoàn tất đơn hàng và ghi danh
            order.Status = OrderStatus.Completed;

            // 4. Xóa giỏ hàng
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

            // 5. Tạo thông báo hệ thống (Quả chuông)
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

            // 5.1. Xử lý chia sẻ doanh thu
            try 
            {
                await _revenueService.ProcessRevenueSplitAsync(request.OrderId);
            }
            catch (Exception ex)
            {
                // Logic phụ trợ không nên làm fail toàn bộ flow ghi danh nếu đã save thành công
                // Tuy nhiên trong transaction, nếu ProcessRevenueSplitAsync fail nó sẽ rollback.
                // Vì ExecuteInTransactionAsync có catch và throw.
                Console.WriteLine($"Revenue Split Error: {ex.Message}");
                throw; 
            }

            await _unitOfWork.CommitAsync(cancellationToken);

            // 6. Phát SignalR Real-time
            try
            {
                await _notificationService.NotifyCartUpdatedAsync(userId.ToString());
                await _notificationService.NotifyNewNotificationAsync(userId.ToString());
            }
            catch (Exception ex)
            {
                Console.WriteLine($"SignalR Error: {ex.Message}");
            }

            // 7. Gửi Email thông báo (Lấy Email/UserName từ service để tối ưu performance)
            try
            {
                var userName = await _identityService.GetUserNameByIdAsync(userId);
                if (!string.IsNullOrEmpty(userName))
                {
                    var courseTitles = orderItems.Select(oi => oi.Course.Title).Where(t => t != null).Cast<string>().ToList();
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
