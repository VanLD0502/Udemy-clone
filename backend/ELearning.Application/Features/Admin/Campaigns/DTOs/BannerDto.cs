namespace ELearning.Application.Features.Admin.Campaigns.DTOs;

public class BannerDto
{
    public long Id { get; set; }
    public string Title { get; set; } = null!;
    public string Subtitle { get; set; } = null!;
    public string ImageKey { get; set; } = null!;
    public string? LinkUrl { get; set; }
    public string? CouponCode { get; set; }
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime? CreatedAt { get; set; }
}
