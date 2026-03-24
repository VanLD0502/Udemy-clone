

using ELearning.Application.Common;
using ELearning.Application.Common.Extensions;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;


public record ApplyCouponCommand(string Code, long CourseId) : IRequest<Result<decimal>>;

public class ApplyCouponHandler : IRequestHandler<ApplyCouponCommand, Result<decimal>>
{
    private readonly IUnitOfWork _unitOfWork;

    public ApplyCouponHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<decimal>> Handle(ApplyCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.Code);

        if (coupon == null)
        {
            return Result<decimal>.Failure("Mã giảm giá không hợp lệ hoặc không áp dụng cho khóa học này.");
        }

        if (coupon.ExpiryDate < DateTime.Now || !coupon.IsActive)
        {
            return Result<decimal>.Failure("Mã giảm giá đã hết hạn hoặc không còn hiệu lực.");
        }

        if (coupon.UsageLimit > 0 && coupon.UsedCount >= coupon.UsageLimit)
        {
            return Result<decimal>.Failure("Mã giảm giá đã đạt giới hạn sử dụng.");
        }

        if (coupon == null)
        {
            return Result<decimal>.Failure("Coupon not found.");
        }

        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(c => c.Id == request.CourseId);
        if (course == null)
        {
            return Result<decimal>.Failure("Khóa học không tồn tại.");
        }


        return Result<decimal>.Success(coupon.DiscountValue, "Áp dụng mã giảm giá thành công.");
    }
}