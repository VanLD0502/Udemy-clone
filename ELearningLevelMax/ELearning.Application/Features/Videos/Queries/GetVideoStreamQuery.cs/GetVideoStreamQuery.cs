using ELearning.Application.Common;
using MediatR;

namespace ELearning.Application.Features.Videos.Queries.GetVideoStreamQuery;

public record GetVideoStreamQuery(Guid VideoId) : IRequest<Result<Stream>>;