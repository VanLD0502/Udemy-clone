namespace ELearning.Application.Interfaces;

public interface ILocationService
{
    (string CountryCode, string CurrencyCode) GetLocationByIp(string ipAddress);
}
