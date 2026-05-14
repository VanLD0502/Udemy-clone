using System;



namespace ELearning.Application.Features.Lectures.DTOs;

public class InitVideoResponse
{
    public Guid VideoId { get; set; }
    public string UploadUrl { get; set; } = null!;
}






