using ELearning.Application.Configurations;
using ELearning.Infrastructure.Configurations;
using System.Text.Json.Serialization;
using System.Text.Json;
using Hangfire;
using ELearning.Infrastructure.Realtime;
using Scalar.AspNetCore;
using ELearning.Application.Common.Settings;
using ELearning.Common.Settings;

namespace ELearning.Api.Configurations;

public static class ApiConfiguration
{
    public static WebApplicationBuilder AddApiConfiguration(this WebApplicationBuilder builder)
    {
        var services = builder.Services;
        var configuration = builder.Configuration;

        // Đăng ký các lớp Settings (Options Pattern) tại Composition Root (Api)
        services.AddOptionsConfiguration(configuration);

        services.AddApplicationServices();
        services.AddInfrastructureServices(configuration);
        services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.Converters.Add(
                new JsonStringEnumConverter());
            options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
            options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        });

        services.AddEndpointsApiExplorer();
        services.AddOpenApi(); // Thêm dòng này cho .NET 9 OpenAPI
        services.AddSignalR();
        services.AddCors(options =>
        {
            options.AddDefaultPolicy(
                policy =>
                {
                    policy.WithOrigins("http://127.0.0.1:5173", "http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5174")
                          .AllowAnyHeader()
                          .AllowAnyMethod()
                          .AllowCredentials();
                });
        });


        return builder;
    }

    private static void AddOptionsConfiguration(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<JwtSettings>(configuration.GetSection("Jwt"));
        services.Configure<EmailSettings>(configuration.GetSection("EmailSettings"));
        services.Configure<CloudinaryOptions>(configuration.GetSection("CloudinarySettings"));
        services.Configure<CourseMaintenanceSettings>(configuration.GetSection("CourseMaintenance"));
        services.Configure<S3Settings>(configuration.GetSection("MinIO"));
    }

    public static WebApplication ConfigureApp(this WebApplication app)
    {
        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI();
            app.MapOpenApi();

            app.MapScalarApiReference(options =>
            {
                options
                    .WithTitle("EduFlow API Documentation") // Tên dự án của bạn
                    .WithTheme(ScalarTheme.Purple)         // Chọn màu chủ đạo (Purple, Blue, Mars...)
                    .WithDefaultHttpClient(ScalarTarget.CSharp, ScalarClient.HttpClient);
            });
        }

        app.UseHangfireDashboard();
        app.UseStaticFiles();
        app.UseRouting();
        app.UseCors();
        app.UseAuthentication();
        app.UseAuthorization();

        app.RegisterRecurringJobs();

        app.MapControllers();
        app.MapHub<ReviewNotificationHub>("/hubs/review-notifications");
        app.MapHub<NotificationHub>("/hubs/notifications");

        return app;
    }

    private static void RegisterRecurringJobs(this WebApplication app)
    {
        using (var scope = app.Services.CreateScope())
        {
            var recurringJobManager = scope.ServiceProvider.GetRequiredService<IRecurringJobManager>();
            
            // Sync Market Rates every day at 12:00 AM
            recurringJobManager.AddOrUpdate<ELearning.Infrastructure.Services.BackgroundJobs.ExchangeRateBackgroundJob>(
                "sync-market-rates",
                job => job.SyncMarketRatesAsync(),
                Cron.Daily(0));

            // Release pending balances every day at 1:00 AM
            recurringJobManager.AddOrUpdate<ELearning.Infrastructure.Services.BackgroundJobs.RevenueBackgroundJobs>(
                "release-pending-balances",
                job => job.ReleasePendingBalancesAsync(),
                Cron.Daily(1));
        }
    }
}

