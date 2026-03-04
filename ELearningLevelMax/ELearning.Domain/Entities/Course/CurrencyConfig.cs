namespace ELearning.Models.Entities;

public enum RoundingType
{
    SUFFIX_99 = 0,
    SUFFIX_9000 = 1, //100000->99000
    SUFFIX_0000 = 2, //100001->100000
}
public class CurrencyConfig
{
    public int Id { get; set; }
    public string Currency { get; set; } = null!;
    public decimal ExchangeRate { get; set; }
    public RoundingType RoundingType { get; set; }

    public decimal Price { get; set; }

}