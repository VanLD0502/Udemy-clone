using ELearning.Application.Common;
using ELearning.Application.Features.Payments.DTOs;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using MediatR;

namespace ELearning.Application.Features.Payments.Queries.GetPaymentMethods;

public class GetPaymentMethodsHandler : IRequestHandler<GetPaymentMethodsQuery, Result<List<PaymentMethodInfo>>>
{
    private readonly IEnumerable<IPaymentProvider> _providers;

    public GetPaymentMethodsHandler(IEnumerable<IPaymentProvider> providers)
    {
        _providers = providers;
    }

    public async Task<Result<List<PaymentMethodInfo>>> Handle(GetPaymentMethodsQuery request, CancellationToken ct)
    {
        var results = new List<PaymentMethodInfo>();
        foreach (var provider in _providers)
        {
            try 
            {
                var info = provider.GetPaymentMethodInfo(request.Amount, request.Currency ?? "VND");
                results.Add(info);
            }
            catch (Exception ex)
            {
                // Log error but continue with other providers
                Console.WriteLine($"Error getting info for provider {provider.ProviderKey}: {ex.Message}");
            }
        }

        return Result<List<PaymentMethodInfo>>.Success(results);
    }
}
