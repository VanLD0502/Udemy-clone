namespace ELearning.Application.Interfaces;

public interface IAIService
{
    Task<string> AnalyzeSearchIntentAsync(string query);
    Task<string> GenerateContentAsync(string prompt);
}

