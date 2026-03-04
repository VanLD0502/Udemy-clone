using Amazon.S3;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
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
                "minioadmin",       // access key
                "minioadmin",       // secret key
                config
            );
        });
builder.Services.AddHostedService<Worker>();
builder.Services.AddScoped<IStorageService, S3StorageService>();
// Đăng ký repository nếu bạn dùng generic repository kiểu unitOfWork.Repository<T>()
builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
var host = builder.Build();
host.Run();
