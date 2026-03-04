namespace ELearning.Application.Features.Videos.Commands.CompleteUpload;

using ELearning.Application.Common;
using MediatR;

public record CompleteUploadCommand(Guid VideoId) : IRequest<Result<string>>;