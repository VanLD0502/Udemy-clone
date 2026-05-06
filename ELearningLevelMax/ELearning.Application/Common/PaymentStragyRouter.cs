// PaymentDemo.Core/Services/PaymentStrategyRouter.cs
using ELearning.Application.Interfaces;

namespace PaymentDemo.Core.Services;

public class PaymentStrategyRouter
{
    private readonly IReadOnlyDictionary<string, IPaymentProvider> _providers;

    // DI inject IEnumerable<IPaymentProvider> — tự động collect tất cả providers đã đăng ký
    public PaymentStrategyRouter(IEnumerable<IPaymentProvider> providers)
    {
        _providers = providers.ToDictionary(p => p.ProviderKey, StringComparer.OrdinalIgnoreCase);
    }

    public IPaymentProvider Resolve(string providerKey)
    {
        if (_providers.TryGetValue(providerKey, out var provider))
            return provider;

        throw new NotSupportedException($"Payment provider '{providerKey}' is not registered.");
    }

    public IEnumerable<string> AvailableProviders => _providers.Keys;
}
