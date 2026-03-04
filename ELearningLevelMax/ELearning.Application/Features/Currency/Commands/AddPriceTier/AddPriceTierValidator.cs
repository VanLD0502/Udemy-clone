using FluentValidation;

namespace ELearning.Application.Features.Currency.Commands.AddPriceTier;

public class AddPriceTierValidator : AbstractValidator<AddPriceTierCommand>
{
    public AddPriceTierValidator()
    {
        RuleFor(x => x.Price)
            .GreaterThan(20).WithMessage("Price must be greater than 20 USD.");
    }
}