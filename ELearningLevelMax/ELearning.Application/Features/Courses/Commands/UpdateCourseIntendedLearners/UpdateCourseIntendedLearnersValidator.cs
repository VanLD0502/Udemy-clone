using FluentValidation;

namespace ELearning.Application.Features.Courses.Commands.UpdateCourseIntendedLearners;

public class UpdateCourseIntendedLearnersValidator : AbstractValidator<UpdateCourseIntendedLearnersCommand>
{
    public UpdateCourseIntendedLearnersValidator()
    {
        RuleFor(x => x.Dto.WhatYouWillLearn)
            .NotNull().WithMessage("What You Will Learn cannot be null.");
            
        RuleForEach(x => x.Dto.WhatYouWillLearn)
            .MaximumLength(160).WithMessage("Each learning objective cannot exceed 160 characters.");

        RuleFor(x => x.Dto.Requirements)
            .NotNull().WithMessage("Requirements cannot be null.");

        RuleForEach(x => x.Dto.Requirements)
            .MaximumLength(160).WithMessage("Each requirement cannot exceed 160 characters.");

        RuleFor(x => x.Dto.WhoIsCourseFor)
            .NotNull().WithMessage("Who is Course For cannot be null.");

        RuleForEach(x => x.Dto.WhoIsCourseFor)
            .MaximumLength(160).WithMessage("Each target audience description cannot exceed 160 characters.");
    }
}

