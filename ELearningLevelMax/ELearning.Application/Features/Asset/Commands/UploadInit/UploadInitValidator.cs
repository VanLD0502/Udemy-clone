using FluentValidation;

namespace ELearning.Application.Features.Media.Commands.UploadInit;


public class UploadInitValidator : AbstractValidator<UploadInitCommand>
{
    public UploadInitValidator()
    {
        var allowedImages = new[] { "image/png", "image/jpeg", "image/webp" };
        var allowedVideos = new[] { "video/mp4", "video/webm" };

        RuleFor(x => x.UploadType)
            .IsInEnum().WithMessage("Loại upload không hợp lệ.");

        RuleFor(x => x.ContentType)
            .NotEmpty().WithMessage("Content type là bắt buộc.");

        // Validate cho Image
        RuleFor(x => x.ContentType)
            .Must(allowedImages.Contains)
            .When(x => x.UploadType == Common.UploadType.Image)
            .WithMessage($"Ảnh chỉ hỗ trợ các định dạng: {string.Join(", ", allowedImages)}");

        // Validate cho Video
        RuleFor(x => x.ContentType)
            .Must(allowedVideos.Contains)
            .When(x => x.UploadType == Common.UploadType.Video)
            .WithMessage($"Video chỉ hỗ trợ các định dạng: {string.Join(", ", allowedVideos)}");

    }
}