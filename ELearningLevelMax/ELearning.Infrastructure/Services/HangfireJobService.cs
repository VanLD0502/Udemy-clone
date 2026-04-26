using System.Linq.Expressions;
using ELearning.Application.Interfaces;
using Hangfire;

namespace ELearning.Infrastructure.Services;

public class HangfireJobService : IJobService
{
    public void Enqueue(Expression<Action> methodCall)
    {
        BackgroundJob.Enqueue(methodCall);
    }

    public void Enqueue(Expression<Func<Task>> methodCall)
    {
        BackgroundJob.Enqueue(methodCall);
    }

    public void Enqueue<T>(Expression<Action<T>> methodCall)
    {
        BackgroundJob.Enqueue<T>(methodCall);
    }
}