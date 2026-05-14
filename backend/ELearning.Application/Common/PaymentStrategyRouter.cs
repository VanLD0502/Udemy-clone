using ELearning.Application.Interfaces;

namespace ELearning.Application.Common;

public class PaymentStrategyRouter
{
    private readonly IReadOnlyDictionary<string, IPaymentProvider> _providers;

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
