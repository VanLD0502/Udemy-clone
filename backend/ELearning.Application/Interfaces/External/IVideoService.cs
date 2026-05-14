namespace ELearning.Application.Interfaces;

public interface IVideoService
{
    public Task<Stream> GetVideoStreamAsync(Guid videoId, string filePath);
}
