using FluentValidation;
using ELearning.Domain.Enums;

namespace ELearning.Application.Features.Instructors.Commands.AddPaymentMethod;

public class AddPaymentMethodValidator : AbstractValidator<AddPaymentMethodCommand>
{
    public AddPaymentMethodValidator()
    {
        RuleFor(x => x.Provider)
            .IsInEnum().WithMessage("Invalid payout provider.");

        RuleFor(x => x.ProviderValue)
            .NotEmpty().WithMessage("Provider value (account info) is required.");

        RuleFor(x => x.AccountHolderName)
            .NotEmpty().WithMessage("Account holder name is required.");
            
        // Specific validation based on provider
        When(x => x.Provider == PayoutProvider.PayPal, () => {
            RuleFor(x => x.ProviderValue)
                .EmailAddress().WithMessage("A valid email address is required for PayPal.");
        });

        When(x => x.Provider == PayoutProvider.BankTransfer, () => {
            RuleFor(x => x.ProviderDetail)
                .NotEmpty().WithMessage("Bank name/details are required for bank transfer.");
        });
    }
}

