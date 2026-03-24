
namespace ELearning.Application.Interfaces;

public interface IPriceMatrixCache
{
    decimal GetPrice(int tierId, string currencyCode);
    Task ReloadCache();
}