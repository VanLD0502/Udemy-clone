using ELearning.Application.Features.Users.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
using Microsoft.AspNetCore.Identity;


namespace ELearning.Application.Features.Users.Queries.GetProfile;

public record GetUserProfileQuery : IRequest<Result<UserProfileDto>>;

public class GetProfileHandler : IRequestHandler<GetUserProfileQuery, Result<UserProfileDto>>
{
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;
    private readonly IMapper _mapper;
    public GetProfileHandler(IIdentityService identityService, UserManager<AppUser> userManager, IMapper mapper)
    {
        _identityService = identityService;
        _userManager = userManager;
        _mapper = mapper;
    }
    public async Task<Result<UserProfileDto>> Handle(GetUserProfileQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user == null)
        {
            return Result<UserProfileDto>.Failure("User not found");
        }

        var userProfile = _mapper.Map<UserProfileDto>(user);
        return Result<UserProfileDto>.Success(userProfile);
    }
}





