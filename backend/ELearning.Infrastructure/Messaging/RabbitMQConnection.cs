namespace ELearning.Application.Messaging;

using Microsoft.Extensions.Configuration;


// Infrastructure/Messaging/RabbitMQConnection.cs
using RabbitMQ.Client;

public sealed class RabbitMQConnection : IAsyncDisposable
{
    private IConnection? _connection;
    private readonly IConnectionFactory _factory;
    private readonly SemaphoreSlim _lock = new(1, 1);

    public RabbitMQConnection(IConfiguration config)
    {
        _factory = new ConnectionFactory
        {
            HostName = config["RabbitMQ:Host"]!,
            UserName = config["RabbitMQ:User"]!,
            Password = config["RabbitMQ:Pass"]!,
            AutomaticRecoveryEnabled = true
        };
    }

    public async Task<IConnection> GetConnectionAsync()
    {
        await _lock.WaitAsync();
        try
        {
            if (_connection is null || !_connection.IsOpen)
                _connection = await _factory.CreateConnectionAsync();

            return _connection;
        }
        finally { _lock.Release(); }
    }

    public async ValueTask DisposeAsync()
    {
        if (_connection?.IsOpen == true)
            await _connection.CloseAsync();

        _connection?.Dispose();
    }
}
