namespace ELearning.Application.Features.Instructors.DTOs;

public record InstructorReadinessDto(
    bool HasCompletedProfile,
    bool HasPaymentMethod,
    bool IsReadyToSubmit
);

