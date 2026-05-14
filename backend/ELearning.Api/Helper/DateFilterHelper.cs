namespace ELearning.Helper;

public static class DateFilterHelper
{
    public static DateTime GetStartTime(string orderType)
    {
        var now = DateTime.UtcNow;

        return orderType switch
        {
            "Week" => now.AddDays(-(int)now.DayOfWeek + 1).Date,
            "Month" => new DateTime(now.Year, now.Month, 1),
            "Year" => new DateTime(now.Year, 1, 1),
            _ => DateTime.MinValue
        };
    }
}
