using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using System.Text;

var factory = new ConnectionFactory()
{
    HostName = "localhost"
};

using var connection = factory.CreateConnection();
using var channel = connection.CreateModel();

channel.QueueDeclare(
    queue: "hello",
    durable: false,
    exclusive: false,
    autoDelete: false,
    arguments: null);

string message = "Hello RabbitMQ!";
var body = Encoding.UTF8.GetBytes(message);

// channel.ExchangeDeclare(
//     exchange: "my_exchange",
//     type: ExchangeType.Direct,
//     durable: false,
//     autoDelete: false,
//     arguments: null);

// channel.BasicPublish(
//     exchange: "",
//     routingKey: "hello",
//     basicProperties: null,
//     body: body);

//Fanout
channel.BasicPublish(
    exchange: "amq.fanout",
    routingKey: "",
    basicProperties: null,
    body: body);

Console.WriteLine("Sent: " + message);
