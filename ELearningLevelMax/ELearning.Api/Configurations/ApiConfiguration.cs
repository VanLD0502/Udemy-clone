using ELearning.Application.Configurations;
using ELearning.Infrastructure.Configurations;
using System.Text.Json.Serialization;
using System.Text.Json;
using Hangfire;
using ELearning.Infrastructure.Realtime;
using Scalar.AspNetCore;
namespace Backend.Configurations;

public static class ApiConfiguration
{
    public static WebApplicationBuilder AddApiConfiguration(this WebApplicationBuilder builder)
    {
        var services = builder.Services;
        services.AddApplicationServices();
        services.AddInfrastructureServices(builder.Configuration);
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

        app.MapControllers();
        app.MapHub<ReviewNotificationHub>("/hubs/review-notifications");
        app.MapHub<NotificationHub>("/hubs/notifications");

        return app;
    }
}

