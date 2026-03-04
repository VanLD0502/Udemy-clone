using FluentValidation;

namespace ELearning.Application.Features.Videos.Commands.GenerateUploadUrl;

public class GenerateVideoUploadUrlValidator : AbstractValidator<GenerateUploadUrlCommand>
{
    public GenerateVideoUploadUrlValidator()
    {
        RuleFor(x => x.ContentType)
            .Must(x => x == "video/mp4")
            .WithMessage("Only mp4 is allowed.");

        const long maxSize = 2L * 1024 * 1024 * 1024;
        RuleFor(x => x.FileSize)
            .LessThanOrEqualTo(maxSize)
            .WithMessage("File size cannot exceed 2GB.");
    }
}