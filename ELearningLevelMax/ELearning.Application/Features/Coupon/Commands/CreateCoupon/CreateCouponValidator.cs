


using FluentValidation;

namespace ELearning.Application.Features.Coupons.Commands.CreateCoupon;

public class CreateCouponValidator : AbstractValidator<CreateCouponCommand>
{
    public CreateCouponValidator()
    {
        RuleFor(x => x.dto.UsageLimit)
            .InclusiveBetween(30, 100)
            .When(x => x.dto.UsageLimit > 0)
            .WithMessage("Giới hạn sử dụng phải từ 30 đến 100 lần (nếu có)");

        RuleFor(x => x.dto.DiscountValue)
            .InclusiveBetween(30, 100)
            .When(x => x.dto.DiscountValue > 0)
            .WithMessage("Giá trị giảm giá phải từ 30 đến 100 (nằm rong khoảng quy định)");

        RuleFor(x => x.dto)
            .Must(dto =>
                (dto.UsageLimit > 0) ||
                (dto.DiscountValue > 0)
            )
            .WithMessage("Bạn phải nhập ít nhất Giới hạn sử dụng hoặc Giá trị giảm giá");

        RuleFor(x => x.dto.StartDate)
            .GreaterThan(DateTime.UtcNow)
            .WithMessage("Ngày bắt đầu phải lớn hơn ngày hiện tại");

        RuleFor(x => x.dto.EndiryDate)
            .GreaterThan(x => x.dto.StartDate)
            .WithMessage("Ngày kết thúc phải lớn hơn ngày bắt đầu");
    }
}