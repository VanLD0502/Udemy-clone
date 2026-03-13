using Amazon.S3;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Application.Messaging;
using ELearning.Infrastructure.Context;
using ELearning.Infrastructure.Repositories;
using ELearning.Infrastructure.Services;
using ELearning.VideoWorker;
using Microsoft.EntityFrameworkCore;

var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddDbContext<AppDbContext>(options =>
        {
            options.UseSqlServer(builder.Configuration.GetConnectionString("Sql"));
        });

builder.Services.AddSingleton<IAmazonS3>(sp =>
        {
            var config = new AmazonS3Config
            {
                ServiceURL = "http://localhost:9000",
                ForcePathStyle = true, // BẮT BUỘC cho MinIO
                UseHttp = true
            };

            return new AmazonS3Client(
                "admin",       // access key
                "password123",       // secret key
                config
            );
        });
builder.Services.AddHostedService<TranscodeVideoWorker>();
builder.Services.AddTransient<IStorageService, S3StorageService>();
// Đăng ký repository nếu bạn dùng generic repository kiểu unitOfWork.Repository<T>()
builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddSingleton<RabbitMQConnection>();
builder.Services.AddSingleton<RabbitMQConsumer>();
var host = builder.Build();
host.Run();
