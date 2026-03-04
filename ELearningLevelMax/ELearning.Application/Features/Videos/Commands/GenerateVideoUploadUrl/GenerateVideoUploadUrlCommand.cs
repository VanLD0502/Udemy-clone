using MediatR;

namespace ELearning.Application.Features.Videos.Commands.GenerateUploadUrl;

public record GenerateUploadUrlCommand(
    string ContentType,
    long FileSize
) : IRequest<GenerateVideoUploadUrlResponse>;
