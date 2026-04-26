using System.Linq.Expressions;

namespace ELearning.Application.Interfaces;

public interface IJobService
{
    void Enqueue(Expression<Action> methodCall);
    void Enqueue(Expression<Func<Task>> methodCall);
    void Enqueue<T>(Expression<Action<T>> methodCall);
}