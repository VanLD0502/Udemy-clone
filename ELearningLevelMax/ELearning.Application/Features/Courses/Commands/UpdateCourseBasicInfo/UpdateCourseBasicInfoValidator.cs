using ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;
using FluentValidation;

namespace ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;

public class UpdateCourseBasicInfoValidator : AbstractValidator<UpdateCourseBasicInfoCommand>
{
    public UpdateCourseBasicInfoValidator()
    {
        RuleFor(x => x.Dto.Title)
            .MaximumLength(60).WithMessage("Title cannot exceed 60 characters.");

        RuleFor(x => x.Dto.CategoryId)
            .NotNull().WithMessage("Category is required when a subcategory is selected.")
            .GreaterThan(0).WithMessage("CategoryId must be greater than 0.")
            .When(x => x.Dto.SubCategoryId.HasValue);

        RuleFor(x => x.Dto.SubCategoryId)
            .GreaterThan(0).WithMessage("SubCategoryId must be greater than 0.")
            .When(x => x.Dto.SubCategoryId.HasValue);

        RuleFor(x => x.Dto.SubCategoryId)
            .Null().WithMessage("Subcategory cannot be set without a Category.")
            .When(x => !x.Dto.CategoryId.HasValue);

        // RuleFor(x => x.Dto.Level)
        //     .NotNull().WithMessage("Course level is required.")
        //     .IsInEnum().WithMessage("Invalid course level.");

        RuleFor(x => x.Dto.Description)
            .MinimumLength(20).WithMessage("Description must be at least 20 characters.")
            .MaximumLength(120).WithMessage("Description cannot exceed 120 characters.")
            .When(x => !string.IsNullOrWhiteSpace(x.Dto.Description));
    }
}