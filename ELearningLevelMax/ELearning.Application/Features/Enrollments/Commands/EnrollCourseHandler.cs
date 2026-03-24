
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

public record EnrollCourseCommand(long OrderId) : IRequest<Result<string>>;

public class EnrollCourseHandler : IRequestHandler<EnrollCourseCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    public EnrollCourseHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<string>> Handle(EnrollCourseCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var existingEnrollment = await _unitOfWork.Repository<Enrollment>().AnyAsync(e => e.OrderId == request.OrderId);
            if (existingEnrollment)
            {
                return Result<string>.Success("Webhook đã được xử lý trước đó, học viên đã được ghi danh vào khóa học.");
            }

            var order = await _unitOfWork.Repository<Order>().GetByIdAsync(request.OrderId);
            if (order == null)
            {
                return Result<string>.Failure("Đơn hàng không tồn tại", StatusCode.NotFound);
            }

            var userId = order.UserId;

            var oderItems = await _unitOfWork.Repository<OrderItem>().GetAllAsync(oi => oi.OrderId == request.OrderId);

            foreach (var item in oderItems)
            {
                _unitOfWork.Repository<Enrollment>().Add(new Enrollment { OrderId = request.OrderId, UserId = userId, CourseId = item.CourseId });
            }

            await _unitOfWork.SaveChangesAsync();
            // Logic để ghi danh học viên vào khóa học
            // await _unitOfWork.EnrollmentRepository.AddAsync(new Enrollment { OrderId = request.OrderId });

            return Result<string>.Success("Học viên đã được ghi danh vào khóa học thành công!");
        }
        catch (Exception ex)
        {
            if (ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx
                 && (sqlEx.Number == 2627 || sqlEx.Number == 2601))
            {
                // Đây là tranh chấp thành công, record đã tồn tại
                return Result<string>.Success("Học viên đã được ghi danh bởi process khác.");
            }

            // Nếu là các lỗi khác (DB sập, Network lỗi...), ta phải THROW để Hangfire Retry
            // Đừng return Failure ở đây nếu muốn Hangfire tự chạy lại
            throw;
        }
    }
}