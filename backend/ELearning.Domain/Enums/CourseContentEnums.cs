namespace ELearning.Domain.Enums;

public enum LessonContentType
{
    Video,
    File,
    Quiz,
}

public enum EnrollmentStatus
{
    Active,
    Completed,
    Expired
}

public enum PaymentStatus
{
    Pending,
    Completed,
    Failed,
    Refunded
}

public enum NotificationType
{
    CourseUpdate,
    NewMessage,
    Achievement,
    System,
    Enrollment,
    Other,
    ReviewAuthorizationRequest,
    CourseMaintenance
}

