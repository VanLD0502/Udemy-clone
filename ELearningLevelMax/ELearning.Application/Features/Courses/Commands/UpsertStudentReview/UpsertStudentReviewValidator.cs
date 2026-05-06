using FluentValidation;

namespace ELearning.Application.Features.Courses.Commands.UpsertStudentReview;

public class UpsertStudentReviewValidator : AbstractValidator<UpsertStudentReviewCommand>
{
    public UpsertStudentReviewValidator()
    {
        RuleFor(x => x.CourseId)
            .GreaterThan(0).WithMessage("Course ID is required.");

        RuleFor(x => x.Rating)
            .InclusiveBetween(1, 5).WithMessage("Rating must be between 1 and 5 stars.");

        RuleFor(x => x.Comment)
            .MaximumLength(1000).WithMessage("Comment cannot exceed 1000 characters.");
    }
}

