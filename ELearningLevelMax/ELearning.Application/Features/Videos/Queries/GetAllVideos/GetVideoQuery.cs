
using MediatR;
namespace ELearning.Application.Features.Videos.Queries.GetAllVideos;

public record GetVideoQuery() : IRequest<(long, string, string)>;