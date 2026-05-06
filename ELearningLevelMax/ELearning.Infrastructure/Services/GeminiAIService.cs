using System.Text;
using System.Text.Json;
using ELearning.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace ELearning.Infrastructure.Services;

public class GeminiAIService : IAIService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly string _model;

    public GeminiAIService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _apiKey = configuration["Gemini:ApiKey"] ?? "";
        _model = configuration["Gemini:Model"] ?? "gemini-1.5-flash";
    }

    public async Task<string> AnalyzeSearchIntentAsync(string query)
    {
        // Basic intent analysis (placeholder for future use in Search)
        return await CallGeminiAsync($"Analyze the user's learning intent for this search query: \"{query}\". Return a concise summary of the main topic and level.");
    }

    public async Task<string> GenerateContentAsync(string prompt)
    {
        return await CallGeminiAsync(prompt);
    }

    public async Task<string> CallGeminiAsync(string prompt)
    {
        if (string.IsNullOrEmpty(_apiKey) || _apiKey == "YOUR_GEMINI_API_KEY_HERE")
        {
            return "AI Service not configured. Please provide a valid API Key.";
        }

        var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_model}:generateContent?key={_apiKey}";

        var requestBody = new
        {
            contents = new[]
            {
                new { parts = new[] { new { text = prompt } } }
            }
        };

        var response = await _httpClient.PostAsync(url, new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json"));

        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            return $"Error calling Gemini API: {error}";
        }

        var jsonResponse = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(jsonResponse);

        try
        {
            return doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString() ?? "";
        }
        catch
        {
            return "Failed to parse AI response.";
        }
    }
}

