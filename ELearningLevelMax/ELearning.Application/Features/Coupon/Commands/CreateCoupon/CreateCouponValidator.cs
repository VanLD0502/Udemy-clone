using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using FluentValidation;

namespace ELearning.Application.Features.Coupons.Commands.CreateCoupon;

public class CreateCouponValidator : AbstractValidator<CreateCouponCommand>
{
    public CreateCouponValidator()
    {
        // 1. Mã code không được trống
        RuleFor(x => x.dto.Code)
            .NotEmpty().WithMessage("Mã giảm giá không được để trống")
            .MaximumLength(50).WithMessage("Mã giảm giá không được quá 50 ký tự");

        // 2. Giới hạn sử dụng (10 - 100) theo yêu cầu mới nhất
        RuleFor(x => x.dto.UsageLimit)
            .InclusiveBetween(10, 100)
            .When(x => x.dto.UsageLimit > 0)
            .WithMessage("Giới hạn sử dụng phải từ 10 đến 100 lần.");

        RuleFor(x => x.dto.DiscountValue)
            .LessThanOrEqualTo(100)
            .When(x => x.Type == CouponType.Percentage)
            .WithMessage("Phần trăm giảm giá không được vượt quá 100%");

        // 4. Logic ràng buộc cho mức giảm sâu (30% - 90%)
        RuleFor(x => x)
            .Must(x => x.dto.UsageLimit > 0)
            .When(x => x.Type == CouponType.Percentage && x.dto.DiscountValue >= 30 && x.dto.DiscountValue <= 90)
            .WithMessage("Với mức giảm từ 30% đến 90%, bạn bắt buộc phải thiết lập Giới hạn số lượng sử dụng.");

        // 5. Thời gian bắt đầu (Cho phép buffer 5 phút cho độ trễ mạng)
        RuleFor(x => x.dto.StartDate)
            .GreaterThanOrEqualTo(DateTime.UtcNow.AddMinutes(-5))
            .WithMessage("Ngày bắt đầu không hợp lệ (phải từ thời điểm hiện tại)");

        // 6. Thời gian kết thúc
        RuleFor(x => x.dto.ExpiryDate)
            .GreaterThan(x => x.dto.StartDate)
            .WithMessage("Ngày hết hạn phải sau ngày bắt đầu");

        // 7. Giới hạn thời hạn tối đa 7 ngày theo yêu cầu
        RuleFor(x => x)
            .Must(x => (x.dto.ExpiryDate - x.dto.StartDate).TotalDays <= 7.01)
            .WithMessage("Thời hạn của mã giảm giá không được vượt quá 7 ngày.");
    }
}