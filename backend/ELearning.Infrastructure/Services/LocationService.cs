

using System.Globalization;
using ELearning.Application.Interfaces;
using MaxMind.GeoIP2;

namespace ELearning.Infrastructure.Services;

public class LocationService : ILocationService
{
    private readonly string _dbPath = "Data/GeoLite2-Country.mmdb"; // Đường dẫn tới file bạn tải về

    public (string CountryCode, string CurrencyCode) GetLocationByIp(string ipAddress)
    {
        try
        {
            // Nếu là localhost (IPv4 hoặc IPv6), trả về mặc định để test
            if (ipAddress == "::1" || ipAddress == "127.0.0.1")
                return ("VN", "VND");

            using var reader = new DatabaseReader(_dbPath);
            var response = reader.Country(ipAddress);
            string countryCode = response.Country.IsoCode ?? "VN"; // Ví dụ: "VN", "US"

            // Dùng RegionInfo của .NET để suy ra tiền tệ từ mã quốc gia
            var region = new RegionInfo(countryCode);
            return (countryCode, region.ISOCurrencySymbol);
        }
        catch
        {
            // Nếu IP không hợp lệ hoặc không tìm thấy trong DB
            return ("US", "USD");
        }
    }
}
