using Backend.Configurations;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using ELearning.Infrastructure.Context;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args).AddApiConfiguration();


var app = builder.Build().ConfigureApp();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        var priceMatrixCache = services.GetRequiredService<IPriceMatrixCache>();
        // Gọi hàm seed ở đây - Đảm bảo hàm này là async hoặc dùng .GetAwaiter().GetResult()
        var userManager = services.GetRequiredService<UserManager<AppUser>>();
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole<long>>>();

        // await DbInitializer.SeedPricingAsync(context);
        // await DbInitializer.SeedSecurityAsync(userManager, roleManager);
        // await DbInitializer.SeedTopicsAsync(context);
        // await ELearning.Infrastructure.SeedData.UdemySeeder.SeedUdemyDataAsync(context, userManager, services);
        // await DbInitializer.SeedCategoryTopicsAsync(context);

        await priceMatrixCache.ReloadCache();
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Có biến khi nạp dữ liệu mẫu bác ơi!");
    }
}
app.Run();

