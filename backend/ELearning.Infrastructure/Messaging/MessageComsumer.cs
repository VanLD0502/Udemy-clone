// Infrastructure/Messaging/RabbitMQConsumer.cs
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

namespace ELearning.Application.Messaging;

public class RabbitMQConsumer
{
    private readonly RabbitMQConnection _rabbitConnection;

    public RabbitMQConsumer(RabbitMQConnection rabbitConnection)
    {
        _rabbitConnection = rabbitConnection;
    }

    public async Task ConsumeAsync(
        string queue,
        Func<string, Task> onMessage,
        CancellationToken ct = default)
    {
        var connection = await _rabbitConnection.GetConnectionAsync();
        var channel = await connection.CreateChannelAsync();

        await channel.QueueDeclareAsync(
            queue: queue,
            durable: true,
            exclusive: false,
            autoDelete: false,
            cancellationToken: ct);

        // Chỉ nhận 1 message tại 1 thời điểm (fair dispatch)
        await channel.BasicQosAsync(prefetchSize: 0, prefetchCount: 1, global: false, cancellationToken: ct);

        var consumer = new AsyncEventingBasicConsumer(channel);

        consumer.ReceivedAsync += async (_, ea) =>
        {
            var body = Encoding.UTF8.GetString(ea.Body.ToArray());
            try
            {
                await onMessage(body);
                await channel.BasicAckAsync(ea.DeliveryTag, multiple: false);
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"Error processing message: {ex}");
                await channel.BasicNackAsync(ea.DeliveryTag, multiple: false, requeue: true);
            }
        };

        await channel.BasicConsumeAsync(
            queue: queue,
            autoAck: false,  // manual ack để đảm bảo at-least-once
            consumer: consumer,
            cancellationToken: ct);

        // Giữ channel sống đến khi cancel
        await Task.Delay(Timeout.Infinite, ct);
    }
}
