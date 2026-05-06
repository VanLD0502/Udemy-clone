
using System.Text.Json.Serialization;
using ELearning.Domain.Entities;



namespace ELearning.Application.Features.Lectures.DTOs;

public class LectureViewDto
{
    public long Id { get; set; }
    public long CourseId { get; set; }

    public string Title { get; set; } = null!;
    public string Description { get; set; } = string.Empty;
    public bool IsPreview { get; set; }
    public bool IsDownloadable { get; set; }
    public long Duration { get; set; }
    public List<Asset> Resources { get; set; } = new List<Asset>();
    public Asset? Asset { get; set; } = null!;
}







