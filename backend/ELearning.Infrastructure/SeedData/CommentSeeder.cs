using System.Diagnostics;
using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using CsvHelper.Configuration.Attributes;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Infrastructure.SeedData;

public class CommentCsvRecord
{
    [Name("rate")] public string Rate { get; set; } = "5.0";
    [Name("comment")] public string Comment { get; set; } = string.Empty;
}

public static class CommentSeeder
{
    public static async Task SeedMassiveCommentsAsync(AppDbContext context, string csvPath)
    {
        // 1. Kiểm tra xem đã seed chưa
        var reviewCount = await context.Set<StudentReview>().CountAsync();
        if (reviewCount >= 100000)
        {
            return;
        }

        Console.WriteLine("[Seeder] Bắt đầu quá trình nạp siêu dữ liệu: 100,000 Comments...");
        var sw = Stopwatch.StartNew();

        // 2. Lấy dữ liệu Course và User
        var courseIds = await context.Courses.Select(c => c.Id).ToListAsync();
        // Lấy User thường (bỏ qua 3 Admin đầu tiên)
        var userIds = await context.Users
            .OrderBy(u => u.Id)
            .Skip(3)
            .Select(u => u.Id)
            .ToListAsync();

        if (!courseIds.Any() || !userIds.Any())
        {
            Console.WriteLine("[Seeder] Không tìm thấy đủ Courses hoặc Users để seed Comments.");
            return;
        }

        if (!File.Exists(csvPath))
        {
            Console.WriteLine($"[Seeder] Lỗi: Không tìm thấy file {csvPath}");
            return;
        }

        // 3. Tạo 100,000 cặp (Course, User) Unique
        Console.WriteLine("[Seeder] Khởi tạo thuật toán trộn cặp (Shuffle)...");
        var allPairs = new List<(long courseId, long userId)>(courseIds.Count * userIds.Count);
        foreach (var cId in courseIds)
        {
            foreach (var uId in userIds)
            {
                allPairs.Add((cId, uId));
            }
        }

        // Fisher-Yates Shuffle
        var random = new Random();
        for (int i = allPairs.Count - 1; i > 0; i--)
        {
            int j = random.Next(i + 1);
            var temp = allPairs[i];
            allPairs[i] = allPairs[j];
            allPairs[j] = temp;
        }

        int targetComments = 100000;
        var selectedPairs = allPairs.Take(targetComments).ToList();
        
        // 4. Đọc file CSV bằng CsvHelper
        Console.WriteLine("[Seeder] Bắt đầu đọc file CSV và Map dữ liệu...");
        var config = new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            HasHeaderRecord = true,
            MissingFieldFound = null,
            HeaderValidated = null,
            BadDataFound = null // Bỏ qua dữ liệu lỗi nếu có
        };

        using var reader = new StreamReader(csvPath);
        using var csv = new CsvReader(reader, config);

        var records = csv.GetRecords<CommentCsvRecord>().Take(targetComments).ToList();

        if (records.Count < selectedPairs.Count)
        {
            selectedPairs = selectedPairs.Take(records.Count).ToList();
        }

        // 5. Nạp dữ liệu với Bulk Insert (Batching)
        // Tắt ChangeTracking để tăng tốc CPU
        context.ChangeTracker.AutoDetectChangesEnabled = false;

        int batchSize = 5000;
        var reviewsBatch = new List<StudentReview>(batchSize);

        Console.WriteLine("[Seeder] Đang Insert vào DB (Mỗi dấu chấm = 5000 records)...");
        for (int i = 0; i < selectedPairs.Count; i++)
        {
            var pair = selectedPairs[i];
            var record = records[i];

            int rating = 5;
            if (double.TryParse(record.Rate, CultureInfo.InvariantCulture, out double r))
            {
                rating = (int)Math.Round(r);
                if (rating < 1) rating = 1;
                if (rating > 5) rating = 5;
            }

            var review = new StudentReview
            {
                CourseId = pair.courseId,
                StudentId = pair.userId,
                Rating = rating,
                Comment = !string.IsNullOrWhiteSpace(record.Comment) ? record.Comment : "Excellent course!",
                CreatedAt = DateTime.UtcNow.AddDays(-random.Next(1, 365)) // Random ngày trong 1 năm qua
            };

            reviewsBatch.Add(review);

            if (reviewsBatch.Count >= batchSize)
            {
                await context.Set<StudentReview>().AddRangeAsync(reviewsBatch);
                await context.SaveChangesAsync();
                reviewsBatch.Clear();
                Console.Write(".");
            }
        }

        // Lưu những bản ghi cuối cùng
        if (reviewsBatch.Any())
        {
            await context.Set<StudentReview>().AddRangeAsync(reviewsBatch);
            await context.SaveChangesAsync();
        }

        // Bật lại ChangeTracking
        context.ChangeTracker.AutoDetectChangesEnabled = true;

        sw.Stop();
        Console.WriteLine();
        Console.WriteLine($"[Seeder] Hoàn tất nạp {selectedPairs.Count} comments trong {sw.Elapsed.TotalSeconds:F2} giây!");
    }
}
