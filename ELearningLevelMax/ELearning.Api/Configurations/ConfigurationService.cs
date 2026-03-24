
using System.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using ELearning.Services;
using ELearning.Models.Entities;
using CloudinaryDotNet;
using Mapster;
using ELearning.Application.Configurations;
using ELearning.Infrastructure.Configurations;
using ELearning.Domain.Entities;
using System.Text.Json.Serialization;
using System.Text.Json;
namespace Backend.Configurations;

public static class ConfigurationService
{
    public static WebApplicationBuilder ConfigureBuilder(this WebApplicationBuilder builder)
    {
        var services = builder.Services;
        services.AddApplicationServices();
        services.AddInfrastructureServices(builder.Configuration);
        services.Configure<IdentityOptions>(options =>
        {
            options.Password.RequireDigit = false;
            options.Password.RequireLowercase = false;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequireUppercase = false;
            options.Password.RequiredLength = 6;
            options.Password.RequiredUniqueChars = 1;
        });



        // TypeAdapterConfig<AttemptExam, ExamLeaderboardDto>.NewConfig()
        //     .Map(dest => dest.DisplayName, src => src.User!.FirstName + " " + src.User.LastName)
        //     .Map(dest => dest.TimeSpentSeconds, src =>
        //         src.CompletedAt.HasValue ? (src.CompletedAt.Value - src.StartedAt).TotalSeconds : 0)
        //     .Map(dest => dest.AvatarUrl, src => src.User!.AvatarUrl);
        // TypeAdapterConfig<ExamComment, ExamCommentDto>.NewConfig()
        //     .Map(dest => dest.DisplayName, src => src.User!.FirstName + " " + src.User.LastName)
        //     .Map(dest => dest.AvatarUrl, src => src.User!.AvatarUrl);




        // Add services to the container.
        services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.Converters.Add(
                new JsonStringEnumConverter());
            options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        });
        services.AddEndpointsApiExplorer();
        services.AddCors(options =>
        {
            options.AddDefaultPolicy(
                policy =>
                {
                    policy.WithOrigins("http://127.0.0.1:5173", "http://localhost:5173", "http://localhost:3000")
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
        }

        app.UseRouting();
        app.UseCors();

        app.UseAuthentication();
        app.UseAuthorization();

        app.MapControllers();

        return app;
    }
}
