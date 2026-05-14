using FluentValidation;

namespace ELearning.Application.Features.Assets.Commands.UploadInit;

public class UploadInitValidator : AbstractValidator<UploadInitCommand>
{
    // Định nghĩa danh sách các Bucket được phép
    private static readonly string[] AllowedBuckets = { "images", "videos", "files", "avatars" };

    // Định nghĩa các ContentType phổ biến (tùy thuộc vào yêu cầu của bạn)
    private static readonly string[] AllowedContentTypes =
    {
        "image/jpeg", "image/png", "image/gif", "image/webp", // Images
        "video/mp4", "video/mpeg", "video/quicktime",       // Videos
        "application/pdf", "application/zip", "application/msword", // Files
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    };

    public UploadInitValidator()
    {
        // RuleFor(x => x.BucketName)
        //     .NotEmpty().WithMessage("Bucket name is required.")
        //     .Must(bucket => AllowedBuckets.Contains(bucket.ToLower()))
        //     .WithMessage($"Bucket name must be one of the following: {string.Join(", ", AllowedBuckets)}");

        // RuleFor(x => x.ContentType)
        //     .NotEmpty().WithMessage("Content type is required.")
        //     .Must(type => AllowedContentTypes.Contains(type.ToLower()))
        //     .WithMessage("This file type is not supported.");

        // // Rule bổ sung: Check logic chéo giữa Bucket và ContentType (Optional)
        // RuleFor(x => x)
        //     .Must(x => ValidateMatchBucketAndType(x.BucketName, x.ContentType))
        //     .WithMessage("Content type does not match the selected bucket.");
    }

    private bool ValidateMatchBucketAndType(string bucket, string contentType)
    {
        if (bucket.ToLower() == "images" && !contentType.StartsWith("image/")) return false;
        if (bucket.ToLower() == "videos" && !contentType.StartsWith("video/")) return false;
        return true;
    }
}
