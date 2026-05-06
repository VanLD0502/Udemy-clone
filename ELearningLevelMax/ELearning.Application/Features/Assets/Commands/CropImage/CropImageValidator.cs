
using System.Data;
using FluentValidation;

namespace ELearning.Application.Features.Assets.Commands.CropImage;

public class CropImageValidator : AbstractValidator<CropImageCommand>
{
    public CropImageValidator()
    {
        RuleFor(x => x.ImagePath).NotEmpty().WithMessage("ImagePath không được để trống");
        RuleFor(x => x.X).GreaterThanOrEqualTo(0).WithMessage("X phải lớn hơn hoặc bằng 0");
        RuleFor(x => x.Y).GreaterThanOrEqualTo(0).WithMessage("Y phải lớn hơn hoặc bằng 0");
        RuleFor(x => x.Width).GreaterThan(0).WithMessage("Width phải lớn hơn 0");
        RuleFor(x => x.Height).GreaterThan(0).WithMessage("Height phải lớn hơn 0");
        RuleFor(x => x.ExpectedPrefix).NotEmpty().WithMessage("ExpectedPrefix không được để trống");
    }
}

