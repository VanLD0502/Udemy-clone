using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using System.Text;

var factory = new ConnectionFactory()
{
    HostName = "localhost"
};

using var connection = factory.CreateConnection();
using var channel = connection.CreateModel();

var queue = channel.QueueDeclare(
    queue: "",
    durable: false,
    exclusive: true,
    autoDelete: false,
    arguments: null);

channel.QueueBind(
    queue: queue.QueueName,
    exchange: "amq.fanout",
    routingKey: "",
    arguments: null);
var consumer = new EventingBasicConsumer(channel);

consumer.Received += (model, ea) =>
{
    var body = ea.Body.ToArray();
    var message = Encoding.UTF8.GetString(body);
    Console.WriteLine("Received: " + message);
};

channel.BasicConsume(
    queue: queue.QueueName,
    autoAck: true,
    consumer: consumer);

Console.WriteLine("Waiting...");
Console.ReadLine();
