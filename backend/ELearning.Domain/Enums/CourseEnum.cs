
namespace ELearning.Domain.Enums;

public enum CourseLevel
{
    Beginner,
    Intermediate,
    Advanced,
    AllLevels
}

public enum CourseStatus
{
    Draft,
    PendingReview,
    Published,
    Reviewing,
    Archived, //<=> Unpublised
    Rejected
}

public enum PublishCourseSortBy
{
    Newest,
    HighestRated,
    MostReviewed,
    PriceLowToHigh,
    PriceHighToLow
}
