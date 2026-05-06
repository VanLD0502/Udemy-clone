using ELearning.Application.Features.Users.DTOs;


using ELearning.Application.Common;

namespace ELearning.Application.Features.Users.Queries.FetchMe;

using ELearning.Application.Interfaces;
using ELearning.Domain.Entities;
using MapsterMapper;
using MediatR;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;






public record FetchMeQuery : IRequest<Result<UserDto>>;


public class FetchMeHandler : IRequestHandler<FetchMeQuery, Result<UserDto>>
{
    private readonly IIdentityService _identityService;
    private readonly UserManager<AppUser> _userManager;
    private readonly RoleManager<IdentityRole<long>> _roleManager;
    private readonly IMapper _mapper;
    public FetchMeHandler(IIdentityService identityService, UserManager<AppUser> userManager, RoleManager<IdentityRole<long>> roleManager, IMapper mapper)
    {
        _identityService = identityService;
        _userManager = userManager;
        _roleManager = roleManager;
        _mapper = mapper;
    }
    public async Task<Result<UserDto>> Handle(FetchMeQuery request, CancellationToken cancellationToken)
    {
        var userId = _identityService.GetUserId();

        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user == null)
        {
            return Result<UserDto>.Failure("User not found");
        }

        var userDto = _mapper.Map<UserDto>(user);

        var roles = await _userManager.GetRolesAsync(user);
        userDto.Role = roles.FirstOrDefault() ?? "User";

        foreach (var roleName in roles)
        {
            var role = await _roleManager.FindByNameAsync(roleName);
            if (role != null)
            {
                var claims = await _roleManager.GetClaimsAsync(role);
                var permissions = claims
                    .Where(c => c.Type == "Permission")
                    .Select(c => c.Value);

                userDto.Permissions.AddRange(permissions);
            }
        }

        userDto.Permissions = userDto.Permissions.Distinct().ToList();

        return Result<UserDto>.Success(userDto);
    }
}






