using Microsoft.AspNetCore.Http;
namespace ELearning.Application.Features.Quiz.DTOs;

public class CreateExamRequest
{
    public string Title { get; set; } = null!;
    public string? Description { get; set; }
    public int DurationMinutes { get; set; } = 60;
    public int TotalScore { get; set; } = 100;
    public bool IsPublic { get; set; } = true;
    public bool IsPasswordRequired { get; set; } = false;
    public string? Password { get; set; }
    public bool IsRandomQuestion { get; set; } = false;
    public IFormFile? ThumbnailImage { get; set; } = null;
}




