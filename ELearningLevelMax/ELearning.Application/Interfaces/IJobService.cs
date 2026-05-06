using System.Linq.Expressions;

namespace ELearning.Application.Interfaces;

public interface IJobService
{
    void Enqueue(Expression<Action> methodCall);
    void Enqueue(Expression<Func<Task>> methodCall);
    void Enqueue<T>(Expression<Action<T>> methodCall);
    void Enqueue<T>(Expression<Func<T, Task>> methodCall);
    void Schedule(Expression<Action> methodCall, TimeSpan delay);
    void Schedule(Expression<Func<Task>> methodCall, TimeSpan delay);
    void Schedule<T>(Expression<Action<T>> methodCall, TimeSpan delay);
    void Schedule<T>(Expression<Func<T, Task>> methodCall, TimeSpan delay);
}
