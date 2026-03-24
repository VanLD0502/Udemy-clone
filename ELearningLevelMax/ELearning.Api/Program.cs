
using Backend.Configurations;
using ELearning.Application.Interfaces;
using ELearning.Infrastructure.Context;
using Hangfire;

var builder = WebApplication.CreateBuilder(args).ConfigureBuilder();

builder.Services.AddHangfire(configuration => configuration
    .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
    .UseSimpleAssemblyNameTypeSerializer()
    .UseRecommendedSerializerSettings()
    .UseSqlServerStorage(builder.Configuration.GetConnectionString("Sql")));

builder.Services.AddHangfireServer(options =>
{
    options.WorkerCount = 5; // Số lượng đầu bếp xử lý cùng lúc
});
var app = builder.Build().ConfigureApp();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        var priceMatrixCache = services.GetRequiredService<IPriceMatrixCache>();
        // Gọi hàm seed ở đây - Đảm bảo hàm này là async hoặc dùng .GetAwaiter().GetResult()
        await DbInitializer.SeedCategoriesAsync(context);
        await DbInitializer.SeedPricingAsync(context);
        await priceMatrixCache.ReloadCache(); // Nạp lại cache sau khi seed dữ liệu giá
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Có biến khi nạp dữ liệu mẫu bác ơi!");
    }
}
app.UseHangfireDashboard();

app.Run();

