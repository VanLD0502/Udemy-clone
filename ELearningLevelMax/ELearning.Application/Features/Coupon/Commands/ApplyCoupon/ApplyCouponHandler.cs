

using ELearning.Application.Common;
using ELearning.Application.Common.Extensions;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using ELearning.Models.Entities.Courses;
using MediatR;


public record ApplyCouponResult(decimal OriginalPrice, decimal DiscountedPrice, decimal DiscountAmount, string Message);

public record ApplyCouponCommand(string Code, long CourseId) : IRequest<Result<ApplyCouponResult>>;

public class ApplyCouponHandler : IRequestHandler<ApplyCouponCommand, Result<ApplyCouponResult>>
{
    private readonly IUnitOfWork _unitOfWork;

    public ApplyCouponHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<ApplyCouponResult>> Handle(ApplyCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.Code);

        if (coupon == null || (coupon.CourseId.HasValue && coupon.CourseId != request.CourseId))
        {
            return Result<ApplyCouponResult>.Failure("Mã giảm giá không hợp lệ hoặc không áp dụng cho khóa học này.");
        }

        if (coupon.ExpiryDate < DateTime.Now || !coupon.IsActive)
        {
            return Result<ApplyCouponResult>.Failure("Mã giảm giá đã hết hạn hoặc không còn hiệu lực.");
        }

        if (coupon.UsageLimit > 0 && coupon.UsedCount >= coupon.UsageLimit)
        {
            return Result<ApplyCouponResult>.Failure("Mã giảm giá đã đạt giới hạn sử dụng.");
        }

        var course = await _unitOfWork.Repository<Course>().FirstOrDefaultAsync(
            predicate: c => c.Id == request.CourseId,
            includes: [c => c.PriceTier!]
        );
        
        if (course == null)
        {
            return Result<ApplyCouponResult>.Failure("Khóa học không tồn tại.");
        }

        decimal originalPrice = course.PriceTier?.Price ?? 0;
        decimal discountedPrice = originalPrice;
        decimal discountAmount = 0;

        switch (coupon.Type)
        {
            case CouponType.FixedPrice:
                discountedPrice = coupon.DiscountValue;
                discountAmount = originalPrice - discountedPrice;
                break;
            case CouponType.Percentage:
                discountAmount = originalPrice * (coupon.DiscountValue / 100);
                discountedPrice = originalPrice - discountAmount;
                break;
            case CouponType.Free:
                discountedPrice = 0;
                discountAmount = originalPrice;
                break;
        }

        // Đảm bảo giá không âm
        if (discountedPrice < 0) discountedPrice = 0;

        var result = new ApplyCouponResult(originalPrice, discountedPrice, discountAmount, "Áp dụng mã giảm giá thành công.");

        return Result<ApplyCouponResult>.Success(result);
    }
}