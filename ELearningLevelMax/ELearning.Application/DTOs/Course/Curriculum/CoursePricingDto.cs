

public class CoursePricingDto
{
    public bool IsFree { get; set; }
    public int PriceTierId { get; set; }

    public int DiscountPercentage { get; set; }
    public int? DiscountDays { get; set; }
}