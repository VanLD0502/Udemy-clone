using System;

namespace ELearning.Application.DTOs;

public class InitVideoResponse
{
    public Guid VideoId { get; set; }
    public string UploadUrl { get; set; } = null!;
}