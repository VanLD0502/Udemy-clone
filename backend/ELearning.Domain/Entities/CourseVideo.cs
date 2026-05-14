using ELearning.Domain.Common;

namespace ELearning.Domain.Entities
{
    public enum VideoStatus
    {
        Uploading = 0,
        Processing = 1,
        Ready = 2,
        Failed = 3
    }

    public class CourseVideo : BaseEntity
    {
        public string Title { get; set; } = null!;

        public string S3Key { get; set; } = null!;

        public VideoStatus Status { get; set; }

        public string UserId { get; set; } = null!;

        public string? HslMasterUrl { get; set; }

        public string GetVariantKey(string resolution)
        {
            // Tách path và tên file
            var directory = Path.GetDirectoryName(S3Key); // "user1"
            var fileName = Path.GetFileName(S3Key);      // "abc.mp4"

            //resolution: "720p" => "user1/720p/abc.mp4"
            return $"{directory}/{resolution}/{fileName}";
        }
    }
}
