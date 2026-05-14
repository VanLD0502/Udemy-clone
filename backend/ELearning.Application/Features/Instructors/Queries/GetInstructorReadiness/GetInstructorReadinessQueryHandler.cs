using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Instructors.Queries.GetInstructorReadiness;

public record GetInstructorReadinessQuery : IRequest<Result<InstructorReadinessDto>>;

public class GetInstructorReadinessQueryHandler : IRequestHandler<GetInstructorReadinessQuery, Result<InstructorReadinessDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;

    public GetInstructorReadinessQueryHandler(
        IUnitOfWork unitOfWork,
        IIdentityService identityService,
        UserManager<AppUser> userManager)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _userManager = userManager;
    }

    public async Task<Result<InstructorReadinessDto>> Handle(GetInstructorReadinessQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var user = await _userManager.FindByIdAsync(userId.ToString());

        if (user == null) return Result<InstructorReadinessDto>.Failure("User not found.");

        bool hasCompletedProfile = !string.IsNullOrWhiteSpace(user.FullName) &&
                                  !string.IsNullOrWhiteSpace(user.HeadLine);

        // Readiness check: just need ANY payment method
        bool hasPaymentMethod = await _unitOfWork.Repository<InstructorPaymentMethod>()
            .AnyAsync(b => b.InstructorId == userId);

        bool isReadyToSubmit = hasCompletedProfile && hasPaymentMethod;

        return Result<InstructorReadinessDto>.Success(new InstructorReadinessDto(
            hasCompletedProfile,
            hasPaymentMethod,
            isReadyToSubmit
        ));
    }
}


