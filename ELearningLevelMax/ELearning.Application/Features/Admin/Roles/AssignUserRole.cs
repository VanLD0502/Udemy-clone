using ELearning.Application.Common;
using ELearning.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Admin.Roles;

public record AssignUserRoleCommand(long UserId, string RoleName) : IRequest<Result<string>>;

public class AssignUserRoleHandler : IRequestHandler<AssignUserRoleCommand, Result<string>>
{
    private readonly UserManager<AppUser> _userManager;
    private readonly RoleManager<IdentityRole<long>> _roleManager;

    public AssignUserRoleHandler(UserManager<AppUser> userManager, RoleManager<IdentityRole<long>> roleManager)
    {
        _userManager = userManager;
        _roleManager = roleManager;
    }

    public async Task<Result<string>> Handle(AssignUserRoleCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.UserId.ToString());
        if (user == null)
        {
            return Result<string>.Failure("User not found.");
        }

        if (!await _roleManager.RoleExistsAsync(request.RoleName))
        {
            return Result<string>.Failure($"Role '{request.RoleName}' does not exist.");
        }

        var res = await _userManager.AddToRoleAsync(user, request.RoleName);
        if (res.Succeeded)
        {
            return Result<string>.Success($"User '{user.UserName}' assigned to role '{request.RoleName}'.");
        }

        return Result<string>.Failure(string.Join(", ", res.Errors.Select(e => e.Description)));
    }
}

