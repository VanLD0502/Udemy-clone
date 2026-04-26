
using ELearning.Application.Common;
using MediatR;

public class CropImageCommand : IRequest<Result<string>>
{
    public string ImagePath { get; set; } = string.Empty;
    public int X { get; set; }
    public int Y { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public string ExpectedPrefix { get; set; } = string.Empty;
}