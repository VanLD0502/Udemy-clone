using System.Net.Http;
using System.Threading.Tasks;
using System;

public class Program
{
    public static async Task Main()
    {
        var apiKey = "AIzaSyDc1VKvXLhbt5-BNPi6M2zwCEHc1RLdtYs";
        var url = $"https://generativelanguage.googleapis.com/v1beta/models?key={apiKey}";
        
        using var client = new HttpClient();
        var response = await client.GetAsync(url);
        var content = await response.Content.ReadAsStringAsync();
        
        Console.WriteLine(content);
    }
}
