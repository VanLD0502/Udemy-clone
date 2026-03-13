using FluentValidation;

namespace ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;

public class UpdateDraftBasicInfoValidator : AbstractValidator<UpdateDraftBasicInfoCommand>
{
    public UpdateDraftBasicInfoValidator()
    {
        RuleFor(x => x.dto.Title)
            .MaximumLength(60).WithMessage("Title cannot exceed 60 characters.");

        RuleFor(x => x.dto.CategoryId)
            .NotNull().WithMessage("Category is required when a subcategory is selected.")
            .GreaterThan(0).WithMessage("CategoryId must be greater than 0.")
            .When(x => x.dto.SubCategoryId.HasValue);

        RuleFor(x => x.dto.SubCategoryId)
            .GreaterThan(0).WithMessage("SubCategoryId must be greater than 0.")
            .When(x => x.dto.SubCategoryId.HasValue);

        RuleFor(x => x.dto.SubCategoryId)
            .Null().WithMessage("Subcategory cannot be set without a Category.")
            .When(x => !x.dto.CategoryId.HasValue);

        RuleFor(x => x.dto.Level)
            .NotNull().WithMessage("Course level is required.")
            .IsInEnum().WithMessage("Invalid course level.");

        RuleFor(x => x.dto.Description)
            .MaximumLength(120).WithMessage("Description cannot exceed 120 characters.");
    }
}