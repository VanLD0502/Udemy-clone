using System.Globalization;
using System.Text.Json;
using CsvHelper;
using CsvHelper.Configuration;
using CsvHelper.Configuration.Attributes;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using ELearning.Infrastructure.Context;
using ELearning.Infrastructure.Services;
using ELearning.Models.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ELearning.Infrastructure.SeedData;

public class UdemyCsvRecord
{
    [Name("id")] public long Id { get; set; }
    [Name("title")] public string Title { get; set; } = string.Empty;
    [Name("url")] public string Url { get; set; } = string.Empty;
    [Name("is_paid")] public string IsPaidStr { get; set; } = "False";
    [Name("instructor_names")] public string InstructorNames { get; set; } = string.Empty;
    [Name("category")] public string Category { get; set; } = string.Empty;
    [Name("headline")] public string Headline { get; set; } = string.Empty;
    [Name("num_subscribers")] public string NumSubscribers { get; set; } = "0";
    [Name("rating")] public string Rating { get; set; } = "0";
    [Name("num_reviews")] public string NumReviews { get; set; } = "0";
    [Name("instructional_level")] public string InstructionalLevel { get; set; } = "Beginner";
    [Name("objectives")] public string Objectives { get; set; } = string.Empty;
    [Name("curriculum")] public string Curriculum { get; set; } = string.Empty;

    public bool IsPaid => bool.TryParse(IsPaidStr, out var b) ? b : false;
    public double RatingParsed => double.TryParse(Rating, CultureInfo.InvariantCulture, out var d) ? d : 0;
    public int NumReviewsParsed => int.TryParse(NumReviews, out var i) ? i : 0;
}

public static class UdemySeeder
{
    private static readonly Dictionary<string, string> CategoryMapping = new()
    {
        { "Development", "Lập trình" },
        { "Design", "Thiết kế" },
        { "Business", "Kinh doanh" },
        { "Marketing", "Marketing & Branding" },
        { "IT & Software", "Công nghệ thông tin" },
        { "Finance & Accounting", "Tài chính & Kế toán" },
        { "Health & Fitness", "Sức khỏe & Thể hình" },
        { "Personal Development", "Phát triển bản thân" },
        { "Music", "Âm nhạc" }
    };

    private static readonly HashSet<string> ExcludedCategories = new()
    {
        "Teaching & Academics",
        "Photography & Video",
        "Office Productivity",
        "Lifestyle"
    };

    private static readonly Dictionary<int, int> SubCatCounter = new();

    public static async Task SeedUdemyDataAsync(AppDbContext context, UserManager<AppUser> userManager, IServiceProvider serviceProvider)
    {
        var currentCount = await context.Courses.CountAsync();
        var hasTopics = await context.CourseTopics.AnyAsync();

        if (currentCount >= 500 && hasTopics) return;

        if (currentCount >= 500 && !hasTopics)
        {
            await RunTopicEnrichment(serviceProvider);
            return;
        }

        Console.WriteLine("[Seeder] Resetting counters and starting Smart Seeding (Target: 500 Courses)...");
        SubCatCounter.Clear();

        var instructorIds = await SeedInstructorsAsync(userManager);
        var csvPath = Path.Combine("d:\\AMyProjectWeb\\YaYa\\udemy_courses.csv");
        if (!File.Exists(csvPath)) return;

        // Tăng maxPerCategory để đảm bảo đủ 500 sau khi trừ các danh mục bị loại bỏ
        var selectedRecords = LoadDiverseRecords(csvPath, maxPerCategory: 70);
        Console.WriteLine($"[Seeder] Loaded {selectedRecords.Count} records after filtering.");

        var random = new Random();
        var priceTiers = await context.PriceTiers.ToListAsync();
        var freeTier = priceTiers.FirstOrDefault(p => p.Price == 0);
        var thumbnailKeys = Enumerable.Range(1, 11).Select(i => $"OIP ({i}).jpg").ToArray();

        int seededCount = 0;
        foreach (var record in selectedRecords)
        {
            if (seededCount >= 500) break;

            var (catId, subCatId) = await GetOrCreateCategories(context, record.Category, record.Title);

            CourseLevel level = record.InstructionalLevel switch
            {
                "All Levels" => CourseLevel.AllLevels,
                "Intermediate Level" => CourseLevel.Intermediate,
                "Expert Level" => CourseLevel.Advanced,
                _ => CourseLevel.Beginner
            };

            var objectivesList = record.Objectives.Split(new[] { ".,", ". ", " - " }, StringSplitOptions.RemoveEmptyEntries)
                .Select(o => o.Trim().TrimEnd('.'))
                .Take(5).ToList();
            if (!objectivesList.Any()) objectivesList.Add("Master " + record.Category);

            var newCourse = new Course
            {
                Title = record.Title,
                Slug = record.Url.Split('/').LastOrDefault(s => !string.IsNullOrEmpty(s)) ?? (record.Title.ToLower().Replace(" ", "-") + "-" + Guid.NewGuid().ToString().Substring(0, 5)),
                Subtitle = record.Headline,
                Description = record.Headline + "\n\n" + record.Objectives,
                ThumbnailKey = thumbnailKeys[random.Next(thumbnailKeys.Length)],
                WhatYouWillLearn = JsonSerializer.Serialize(objectivesList),
                Rating = record.RatingParsed,
                NumReviews = record.NumReviewsParsed,
                IsPaid = record.IsPaid,
                CategoryId = catId,
                SubCategoryId = subCatId,
                Level = level,
                PriceTierId = record.IsPaid ? priceTiers[random.Next(1, priceTiers.Count)].Id : freeTier?.Id,
                InstructorId = instructorIds[random.Next(instructorIds.Count)],
                Status = CourseStatus.Published,
                Requirements = JsonSerializer.Serialize(new List<string> { "Basic skills", "Interest in " + record.Category }),
                WhoIsCourseFor = JsonSerializer.Serialize(new List<string> { level.ToString() + " learners" }),
                VideoLength = random.Next(30, 900) // Random từ 30p đến 15h
            };

            context.Courses.Add(newCourse);
            seededCount++;
        }

        await context.SaveChangesAsync();
        await RunTopicEnrichment(serviceProvider);
    }

    private static async Task<(int catId, int subCatId)> GetOrCreateCategories(AppDbContext context, string rawCategory, string title)
    {
        string categoryName = CategoryMapping.GetValueOrDefault(rawCategory, rawCategory);

        var parentCat = await context.Categories.FirstOrDefaultAsync(c => c.Name == categoryName);
        if (parentCat == null)
        {
            parentCat = new Category { Name = categoryName, Slug = rawCategory.ToLower().Replace(" ", "-"), Description = categoryName, CreatedBy = 1, IsActive = true };
            await context.Categories.AddAsync(parentCat);
            await context.SaveChangesAsync();
        }

        // Logic giới hạn SubCategory: Tối thiểu 3, tối đa 5
        string subCatName = GetSmartSubCatName(rawCategory, title);

        // Kiểm tra xem parent này đã có bao nhiêu sub r?
        if (!SubCatCounter.ContainsKey(parentCat.Id))
        {
            SubCatCounter[parentCat.Id] = await context.Categories.CountAsync(c => c.ParentCategoryId == parentCat.Id);
        }

        var subCat = await context.Categories.FirstOrDefaultAsync(c => c.Name == subCatName && c.ParentCategoryId == parentCat.Id);

        // Nếu subCat chưa tồn tại VÀ chưa vượt quá giới hạn 5, thì mới tạo mới
        if (subCat == null)
        {
            if (SubCatCounter[parentCat.Id] < 5)
            {
                subCat = new Category { Name = subCatName, Slug = subCatName.ToLower().Replace(" ", "-").Replace("(", "").Replace(")", ""), ParentCategoryId = parentCat.Id, Description = subCatName, CreatedBy = 1, IsActive = true };
                await context.Categories.AddAsync(subCat);
                await context.SaveChangesAsync();
                SubCatCounter[parentCat.Id]++;
            }
            else
            {
                // Nếu vượt quá 5, lấy đại 1 cái subCat cũ của nó để gán vào cho đỡ loạn
                subCat = await context.Categories.FirstOrDefaultAsync(c => c.ParentCategoryId == parentCat.Id);
            }
        }

        return (parentCat.Id, subCat?.Id ?? parentCat.Id);
    }

    private static string GetSmartSubCatName(string parent, string title)
    {
        if (parent == "Development")
        {
            if (title.Contains("Web", StringComparison.OrdinalIgnoreCase)) return "Lập trình Web";
            if (title.Contains("Data", StringComparison.OrdinalIgnoreCase)) return "Khoa học Dữ liệu";
            if (title.Contains("Game", StringComparison.OrdinalIgnoreCase)) return "Phát triển Game";
            if (title.Contains("Mobile", StringComparison.OrdinalIgnoreCase)) return "Lập trình Di động";
            return "Kỹ thuật Phần mềm";
        }
        if (parent == "Design")
        {
            if (title.Contains("UI", StringComparison.OrdinalIgnoreCase) || title.Contains("UX", StringComparison.OrdinalIgnoreCase)) return "Thiết kế UI/UX";
            if (title.Contains("Graphic", StringComparison.OrdinalIgnoreCase)) return "Thiết kế Đồ họa";
            if (title.Contains("3D", StringComparison.OrdinalIgnoreCase)) return "3D & Animation";
            return "Thiết kế Web";
        }
        if (parent == "Business")
        {
            if (title.Contains("Strategy", StringComparison.OrdinalIgnoreCase)) return "Chiến lược Kinh doanh";
            if (title.Contains("Manage", StringComparison.OrdinalIgnoreCase)) return "Quản trị Nhân sự";
            return "Khởi nghiệp";
        }
        if (parent == "Finance & Accounting")
        {
            if (title.Contains("Stock", StringComparison.OrdinalIgnoreCase)) return "Đầu tư Chứng khoán";
            if (title.Contains("Account", StringComparison.OrdinalIgnoreCase)) return "Kế toán Thực hành";
            return "Tài chính Doanh nghiệp";
        }
        return "Nâng cao " + CategoryMapping.GetValueOrDefault(parent, parent);
    }

    private static List<UdemyCsvRecord> LoadDiverseRecords(string csvPath, int maxPerCategory)
    {
        var config = new CsvConfiguration(CultureInfo.InvariantCulture) { HasHeaderRecord = true, MissingFieldFound = null, HeaderValidated = null };
        using var reader = new StreamReader(csvPath);
        using var csv = new CsvReader(reader, config);

        return csv.GetRecords<UdemyCsvRecord>()
            .Where(r => !ExcludedCategories.Contains(r.Category))
            .GroupBy(r => r.Category)
            .SelectMany(g => g.OrderByDescending(r => r.NumReviewsParsed).Take(maxPerCategory))
            .ToList();
    }

    private static async Task<List<long>> SeedInstructorsAsync(UserManager<AppUser> userManager)
    {
        var ids = userManager.Users.Select(u => u.Id).ToList();
        if (ids.Count > 0)
        {
            return ids;
        }
        ids = new List<long>();
        var names = new[] { "Quách Tĩnh", "Hoàng Dung", "Dương Quá", "Tiểu Long Nữ", "Lệnh Hồ Xung", "Nhậm Doanh Doanh", "Trương Vô Kỵ", "Triệu Mẫn", "Tiêu Phong", "Hư Trúc" };
        foreach (var name in names)
        {
            var email = $"vanpc1906+{Guid.NewGuid().ToString().Substring(0, 5)}@gmail.com";
            var user = new AppUser { UserName = email, Email = email, FullName = name, EmailConfirmed = true, CreatedAt = DateTime.UtcNow };
            await userManager.CreateAsync(user, "Seed@123");
            await userManager.AddToRoleAsync(user, "User");
            ids.Add(user.Id);
        }
        return ids;
    }

    private static async Task RunTopicEnrichment(IServiceProvider serviceProvider)
    {
        Console.WriteLine("[Seeder] AI Topic Assignment...");
        await using var scope = serviceProvider.CreateAsyncScope();
        var enrichmentService = scope.ServiceProvider.GetRequiredService<TopicEnrichmentService>();
        await enrichmentService.AutoAssignTopicsAsync();
    }
}
