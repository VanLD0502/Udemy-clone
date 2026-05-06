using ELearning.Application.Common;
using FluentValidation;
using MediatR;
using System.Reflection;

namespace ELearning.Application.Behaviours;

public class ValidationBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public ValidationBehavior(IEnumerable<IValidator<TRequest>> validators)
    {
        _validators = validators;
    }

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        if (!_validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);

        // Chạy tất cả các validators song song
        var validationResults = await Task.WhenAll(
            _validators.Select(v => v.ValidateAsync(context, cancellationToken)));

        // Gom tất cả các lỗi lại
        var failures = validationResults
            .SelectMany(r => r.Errors)
            .Where(f => f != null)
            .ToList();

        if (failures.Count != 0)
        {
            // Group các lỗi theo PropertyName để trả về Dictionary<string, string[]>
            var errors = failures
                .GroupBy(f => f.PropertyName)
                .ToDictionary(
                    g => g.Key,
                    g => g.Select(f => f.ErrorMessage).ToArray()
                );

            // KIỂM TRA: TResponse có phải là Result<T> không?
            var responseType = typeof(TResponse);

            if (responseType.IsGenericType &&
                responseType.GetGenericTypeDefinition() == typeof(Result<>))
            {
                // Lấy kiểu T bên trong Result<T>
                var resultType = responseType.GetGenericArguments()[0];

                // Tạo kiểu Result<T> cụ thể tại Runtime
                var concreteResultType = typeof(Result<>).MakeGenericType(resultType);

                // Tìm phương thức static Failure(object, StatusCode) trong class Result<T>
                var failureMethod = concreteResultType.GetMethod("Failure",
                    BindingFlags.Public | BindingFlags.Static,
                    null,
                    new[] { typeof(object), typeof(StatusCode) },
                    null);

                if (failureMethod != null)
                {
                    // Thực thi hàm Failure và truyền vào Dictionary lỗi
                    var result = failureMethod.Invoke(null, new object[] { errors, StatusCode.ValidationError });
                    return (TResponse)result!;
                }
            }

            // Nếu TResponse không phải là Result<T>, ném Exception để GlobalExceptionHandler xử lý
            throw new ValidationException(failures);
        }

        // Nếu không có lỗi, cho phép Request đi tiếp vào Handler
        return await next();
    }
}