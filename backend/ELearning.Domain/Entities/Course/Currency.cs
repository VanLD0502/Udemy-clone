namespace ELearning.Domain.Entities;

public enum RoundingType
{
    SUFFIX_99 = 0,
    SUFFIX_9000 = 1, //100000->99000
    SUFFIX_0000 = 2, //100001->100000
}
public class Currency
{
    public int Id { get; set; }
    public string Code { get; set; } = null!;
    public decimal ExchangeRate { get; set; }
    public decimal MarketRate { get; set; }
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    public RoundingType RoundingType { get; set; }
    public string Symbol { get; set; } = null!;
    public decimal Price { get; set; }

}
