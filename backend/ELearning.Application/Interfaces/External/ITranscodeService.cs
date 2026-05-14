

public interface ITranscodeService
{
    Task StartProcessingAsync(long videoId, CancellationToken cancellationToken);
}
