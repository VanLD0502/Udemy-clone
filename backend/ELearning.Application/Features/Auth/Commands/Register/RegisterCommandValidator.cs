using FluentValidation;

namespace ELearning.Application.Features.Auth.Commands.Register;

public sealed class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().WithMessage("Email không hợp lệ");
        RuleFor(x => x.FullName).NotEmpty().WithMessage("Họ tên không được để trống");
        RuleFor(x => x.Password).NotEmpty().MinimumLength(6).WithMessage("Password phải có ít nhất 6 ký tự");
    }
}
