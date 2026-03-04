using System.Net.NetworkInformation;

namespace ELearning.Domain.Entities;

public class PriceTier //Usd làm gốc
{
    public int Id { get; set; }
    public decimal Price { get; set; }
}
