using System.Text;
using System.Text.Json;
using ELearning.Application.Interfaces;
using ELearning.Application.Messaging;
using Microsoft.Extensions.Configuration;
using RabbitMQ.Client;
namespace ELearning.Infrastructure.Messaging;

public class MessagePublisher : IMessagePublisher
{
    private readonly RabbitMQConnection _rabbitMQConnection;
    public MessagePublisher(RabbitMQConnection rabbitMQConnection)
    {
        _rabbitMQConnection = rabbitMQConnection;
    }

    public async Task PublishAsync<T>(string queueName, T message, CancellationToken cancellationToken = default)
    {
        var connection = await _rabbitMQConnection.GetConnectionAsync();
        using var channel = await connection.CreateChannelAsync();
        var body = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(message));

        await channel.QueueDeclareAsync(
            queue: queueName,
            durable: true,
            exclusive: false,
            autoDelete: false,
            arguments: null);

        await channel.BasicPublishAsync(
            exchange: "",
            routingKey: queueName,
            mandatory: false,
            basicProperties: new BasicProperties { Persistent = true },
            body: body,
            cancellationToken: cancellationToken);
    }
}
