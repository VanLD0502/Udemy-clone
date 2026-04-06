using FluentValidation;

namespace ELearning.Application.Features.Auth.Commands.Register;

public sealed class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        // RuleFor(x => x.Email).NotEmpty().EmailAddress();
        // RuleFor(x => x.FullName).NotEmpty();
        // RuleFor(x => x.Password).NotEmpty().MinimumLength(6);
    }
}