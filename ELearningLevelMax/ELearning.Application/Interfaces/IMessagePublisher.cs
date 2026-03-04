
namespace ELearning.Application.Interfaces;

public interface IMessagePublisher
{
    Task PublishVideoProcessingAsync(Guid videoId, CancellationToken cancellationToken = default);
}