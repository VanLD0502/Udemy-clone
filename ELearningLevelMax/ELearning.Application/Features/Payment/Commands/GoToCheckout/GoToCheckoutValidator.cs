

using ELearning.Application.Features.Payments.Commands.GoToCheckout;
using FluentValidation;

public class GoToCheckoutValidator : AbstractValidator<GoToCheckoutCommand>
{
    public GoToCheckoutValidator()
    {
    }
}