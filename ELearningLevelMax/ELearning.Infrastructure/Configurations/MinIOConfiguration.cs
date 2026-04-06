
using Amazon.S3;
using ELearning.Application.Common.Settings;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ELearning.Infrastructure.Configurations;

public static class MinIOConfiguration
{
    public static void AddMinIOConfiguration(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<S3Setting>(configuration.GetSection("MinIO"));
        Console.WriteLine($"MinIO Base URL: {configuration["MinIO:BaseUrl"]}");
        services.AddSingleton<IAmazonS3>(sp =>
        {
            var config = new AmazonS3Config
            {
                ServiceURL = configuration["MinIO:BaseUrl"],
                ForcePathStyle = true, // BẮT BUỘC cho MinIO
                UseHttp = true
            };

            var client = new AmazonS3Client(
                configuration["MinIO:AccessKey"],
                configuration["MinIO:SecretKey"],
                config
            );
            return client;
        });
    }
};