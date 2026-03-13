

using System.Text.Json;

public static class Helper
{
    public static JsonSerializerOptions JsonOptions => new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };
}