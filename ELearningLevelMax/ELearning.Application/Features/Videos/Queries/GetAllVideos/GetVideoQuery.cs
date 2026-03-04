
using MediatR;
namespace ELearning.Application.Features.Videos.Queries.GetAllVideos;

public record GetVideoQuery() : IRequest<(Guid, string, string)>;