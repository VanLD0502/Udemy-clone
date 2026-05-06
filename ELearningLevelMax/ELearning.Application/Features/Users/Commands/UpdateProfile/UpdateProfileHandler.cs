using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Users.Commands.UpdateProfile;

public record UpdateProfileCommand : IRequest<Result<string>>
{
    public string FullName { get; init; } = string.Empty;
    public string HeadLine { get; init; } = string.Empty;
    public string Bio { get; init; } = string.Empty;
    public string FacebookUrl { get; init; } = string.Empty;
    public string LinkedinUrl { get; init; } = string.Empty;
    public string TikTokUrl { get; init; } = string.Empty;
    public string InstagramUrl { get; init; } = string.Empty;
    public string WebsiteUrl { get; init; } = string.Empty;
}

public class UpdateProfileHandler : IRequestHandler<UpdateProfileCommand, Result<string>>
{
    private readonly UserManager<AppUser> _userManager;
    private readonly IIdentityService _identityService;
    private readonly IMapper _mapper;
    public UpdateProfileHandler(UserManager<AppUser> userManager, IIdentityService identityService, IMapper mapper)
    {
        _userManager = userManager;
        _identityService = identityService;
        _mapper = mapper;
    }
    public async Task<Result<string>> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();
        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user == null)
        {
            return Result<string>.Failure("User not found");
        }
        _mapper.Map(request, user);
        var result = await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            return Result<string>.Failure($"Failed to update profile: {errors}");
        }
        return Result<string>.Success("Profile updated successfully");
    }
}


