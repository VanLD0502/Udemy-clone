using System.Text;
using System.Text.Json;
using ELearning.Application.Interfaces;
using Microsoft.Extensions.Configuration;
using RabbitMQ.Client;

namespace ELearning.Infrastructure.Services;

public class RabbitMqMessagePublisher : IMessagePublisher, IDisposable
{
    private readonly IConnection _connection;
    private readonly IChannel _channel;
    public RabbitMqMessagePublisher(IConfiguration config)
    {
        var factory = new ConnectionFactory()
        {
            HostName = config["RabbitMQ:Host"]!,
            UserName = config["RabbitMQ:User"]!,
            Password = config["RabbitMQ:Pass"]!,
            // Tự động kết nối lại nếu rớt mạng
            AutomaticRecoveryEnabled = true
        };

        _connection = factory.CreateConnectionAsync().GetAwaiter().GetResult();
        _channel = _connection.CreateChannelAsync().GetAwaiter().GetResult();

        // Khai báo Queue 1 lần duy nhất ở đây
        _channel.QueueDeclareAsync(
            queue: "video-processing",
            durable: true,
            exclusive: false,
            autoDelete: false,
            arguments: null).GetAwaiter().GetResult();
    }

    public async Task PublishVideoProcessingAsync(Guid videoId, CancellationToken cancellationToken = default)
    {
        var message = JsonSerializer.Serialize(new { VideoId = videoId });
        var body = Encoding.UTF8.GetBytes(message);

        // Chỉ việc Publish, không khởi tạo lại gì cả
        await _channel.BasicPublishAsync(
            exchange: "",
            routingKey: "video-processing",
            mandatory: false,
            basicProperties: new BasicProperties { Persistent = true }, // Đảm bảo tin nhắn được lưu nếu RabbitMQ rớt
            body: body,
            cancellationToken: cancellationToken);
    }

    public void Dispose()
    {
        _channel?.CloseAsync().GetAwaiter().GetResult();
        _connection?.CloseAsync().GetAwaiter().GetResult();
    }
}