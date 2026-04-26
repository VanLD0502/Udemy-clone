using ELearning.Application.Features.Courses.Commands.UpdateCourseBasicInfo;
using FluentValidation;

namespace ELearning.Application.Features.Courses.Commands.UpdateDraftBasicInfo;

public class UpdateCourseBasicInfoValidator : AbstractValidator<UpdateCourseBasicInfoCommand>
{
    public UpdateCourseBasicInfoValidator()
    {
        RuleFor(x => x.Dto.Title)
            .MaximumLength(60).WithMessage("Title cannot exceed 60 characters.");

        RuleFor(x => x.Dto.Subtitle)
            .MaximumLength(120).WithMessage("Subtitle cannot exceed 120 characters.");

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

        RuleFor(x => x.Dto.Level)
            .NotNull().WithMessage("Course level is required.")
            .IsInEnum().WithMessage("Invalid course level.");

        RuleFor(x => x.Dto.Description)
            .Must(desc => {
                if (string.IsNullOrWhiteSpace(desc) || desc == "<p></p>") return true;
                var stripped = System.Text.RegularExpressions.Regex.Replace(desc, "<.*?>", " ");
                var plainText = System.Net.WebUtility.HtmlDecode(stripped).Trim();
                var wordCount = plainText.Split(new[] { ' ', '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries).Length;
                return wordCount >= 200;
            }).WithMessage("Description must be at least 200 words (plain text).")
            .Must(desc => {
                if (string.IsNullOrWhiteSpace(desc)) return true;
                var stripped = System.Text.RegularExpressions.Regex.Replace(desc, "<.*?>", " ");
                var plainText = System.Net.WebUtility.HtmlDecode(stripped).Trim();
                var wordCount = plainText.Split(new[] { ' ', '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries).Length;
                return wordCount <= 2000;
            }).WithMessage("Description cannot exceed 2000 words (plain text).")
            .When(x => !string.IsNullOrWhiteSpace(x.Dto.Description));

        RuleFor(x => x.Dto.TopicIds)
            .Must(t => t == null || t.Count <= 4).WithMessage("A course can have a maximum of 4 topics.");

        RuleFor(x => x.Dto.PrimaryTopicId)
            .NotNull().WithMessage("PrimaryTopicId is required when topics are selected.")
            .When(x => x.Dto.TopicIds != null && x.Dto.TopicIds.Count > 0);
    }
}