using ELearning.Api.Configurations;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args).AddApiConfiguration();


var app = builder.Build().ConfigureApp();

var allArgs = Environment.GetCommandLineArgs();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        if (allArgs.Any(a => a.Equals("--seed", StringComparison.OrdinalIgnoreCase)))
        {
            var context = services.GetRequiredService<AppDbContext>();
            var userManager = services.GetRequiredService<UserManager<AppUser>>();
            var roleManager = services.GetRequiredService<RoleManager<IdentityRole<long>>>();

            var courseCount = await context.Courses.CountAsync();

            if (courseCount < 1000)
            {
                Console.WriteLine("[Seeder] Đang nạp dữ liệu khóa học và người dùng...");
                await DbInitializer.SeedSecurityAsync(userManager, roleManager);
                await DbInitializer.SeedPricingAsync(context);
                await DbInitializer.SeedTopicsAsync(context);
                await ELearning.Infrastructure.SeedData.UdemySeeder.SeedUdemyDataAsync(context, userManager, services);
                await DbInitializer.SeedCategoryTopicsAsync(context);
            }

            var reviewCount = await context.StudentReviews.CountAsync();
            if (reviewCount < 100000)
            {
                Console.WriteLine($"[Seeder] Đang nạp 100,000 bình luận...");
                var csvPath = @"d:\AMyProjectWeb\YaYa\Comments.csv";
                await ELearning.Infrastructure.SeedData.CommentSeeder.SeedMassiveCommentsAsync(context, csvPath);
            }

            Console.WriteLine("[Seeder] Chúc mừng! Đã nạp xong 1,000 khóa học và 100,000 bình luận.");
            Environment.Exit(0);
        }
        else
        {
            var priceMatrixCache = services.GetRequiredService<IPriceMatrixCache>();
            await priceMatrixCache.ReloadCache();
        }
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Có biến khi nạp dữ liệu mẫu bác ơi!");
    }
}

app.Run();


