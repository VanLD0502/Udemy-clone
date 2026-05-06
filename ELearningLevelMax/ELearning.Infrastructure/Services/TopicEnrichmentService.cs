using ELearning.Application.Common;
using System.Text.Json;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Infrastructure.Services;

public class TopicAssignment
{
    public long CourseId { get; set; }
    public List<long> TopicIds { get; set; } = new();
    public long PrimaryTopicId { get; set; }
}

public class TopicEnrichmentService
{
    private readonly IAIService _aiService;
    private readonly IUnitOfWork _unitOfWork;

    public TopicEnrichmentService(IAIService aiService, IUnitOfWork unitOfWork)
    {
        _aiService = aiService;
        _unitOfWork = unitOfWork;
    }

    public async Task AutoAssignTopicsAsync()
    {
        var topics = await _unitOfWork.Repository<Topic>().GetAllAsync();
        if (!topics.Any()) return;

        var topicListStr = string.Join("\n", topics.Select(t => $"{t.Id}: {t.Name}"));

        // Get courses without topics
        var courses = await _unitOfWork.CourseRepository.GetAllAsync();
        // Since we are resetting or enriching, we can take all or filters
        // For efficiency, let's process in batches of 20
        var coursesToProcess = courses.ToList();

        int batchSize = 100;
        for (int i = 0; i < coursesToProcess.Count; i += batchSize)
        {
            var batch = coursesToProcess.Skip(i).Take(batchSize).ToList();
            await ProcessBatchAsync(batch, topicListStr);
        }
    }

    private async Task ProcessBatchAsync(List<Course> courses, string topicListStr)
    {
        var coursesInfo = string.Join("\n---\n", courses.Select(c => $"ID: {c.Id}\nTitle: {c.Title}\nSubtitle: {c.Subtitle}"));

        var prompt = $@"
You are an expert e-learning content classifier. 
Given the following list of available Topics (ID: Name):
{topicListStr}

Assign 1 to 3 relevant Topic IDs to each course below. 
Exactly ONE topic must be designated as the Primary Topic (the most relevant one).

Courses to analyze:
{coursesInfo}

Return the result as a strictly valid JSON array of objects with this structure:
[
  {{
    ""CourseId"": 123,
    ""TopicIds"": [1, 2, 3],
    ""PrimaryTopicId"": 1
  }}
]
ONLY return the JSON. No preamble or explanation.";

        var aiResponse = await _aiService.GenerateContentAsync(prompt);
        
        // Clean AI response to extract only the JSON array part
        var startIndex = aiResponse.IndexOf('[');
        var endIndex = aiResponse.LastIndexOf(']');
        
        if (startIndex != -1 && endIndex != -1 && endIndex > startIndex)
        {
            aiResponse = aiResponse.Substring(startIndex, endIndex - startIndex + 1).Trim();
        }
        else if (aiResponse.Contains("```json"))
        {
            aiResponse = aiResponse.Split("```json")[1].Split("```")[0].Trim();
        }
        else if (aiResponse.Contains("```"))
        {
            aiResponse = aiResponse.Split("```")[1].Split("```")[0].Trim();
        }

        try
        {
            var assignments = JsonSerializer.Deserialize<List<TopicAssignment>>(aiResponse, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (assignments == null) return;

            foreach (var assignment in assignments)
            {
                var course = courses.FirstOrDefault(c => c.Id == assignment.CourseId);
                if (course == null) continue;

                // Clear existing and add new
                // Note: Direct access to DB context or Repositories
                var existing = await _unitOfWork.Repository<CourseTopic>().GetAllAsync();
                var toRemove = existing.Where(et => et.CourseId == course.Id).ToList();
                // This is a bit inefficient to get All, but for seeding it's okay. 
                // Better: Add a specialized method to Repository.

                foreach (var tid in assignment.TopicIds)
                {
                    _unitOfWork.Repository<CourseTopic>().Add(new CourseTopic
                    {
                        CourseId = course.Id,
                        TopicId = tid,
                        IsPrimary = tid == assignment.PrimaryTopicId
                    });
                }
            }
            await _unitOfWork.SaveChangesAsync();
            Console.WriteLine($"[AI Tagging] Successfully processed batch of {courses.Count} courses.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[AI Tagging] Error processing batch: {ex.Message}. Response was: {aiResponse}");
        }
    }
}


