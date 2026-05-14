namespace ELearning.Application.Common.Settings;

public class CourseMaintenanceSettings
{
    public int UpdateCooldownDays { get; set; } = 3;
    public int MinAdvanceNoticeHours { get; set; } = 12;
    public int ActualUpdateDelayMinutes { get; set; } = 5;
    public int MaintenanceWindowHours { get; set; } = 24;
}
