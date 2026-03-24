
namespace ELearning.Domain.Enums;

public enum CourseLevel
{
    Beginner,
    Intermediate,
    Advanced,
};

public enum CourseStatus
{
    Draft,
    PendingReview,
    Published,
    Archived, //<=> Unpublised
    Rejected
}