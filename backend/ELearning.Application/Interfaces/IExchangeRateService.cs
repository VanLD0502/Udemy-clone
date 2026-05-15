namespace ELearning.Application.Interfaces;

public interface IExchangeRateService
{
    /// <summary>
    /// Lấy tỷ giá thị trường của một loại tiền tệ (ưu tiên từ Cache)
    /// </summary>
    Task<decimal> GetMarketRateAsync(string currencyCode);

    /// <summary>
    /// Lấy danh sách toàn bộ tỷ giá thị trường đang có trong hệ thống
    /// </summary>
    Task<Dictionary<string, decimal>> GetAllMarketRatesAsync();

    /// <summary>
    /// Cập nhật tỷ giá mới nhất từ API bên ngoài và nạp vào DB/Cache
    /// </summary>
    Task UpdateMarketRatesFromApiAsync();
}
