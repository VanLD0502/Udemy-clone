using ELearning.Application.Common;
using MediatR;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;

namespace ELearning.Application.Features.Admin.Permissions;

public record UpdateRolePermissionsCommand(long RoleId, List<string> Permissions) : IRequest<Result<string>>;

public class UpdateRolePermissionsHandler : IRequestHandler<UpdateRolePermissionsCommand, Result<string>>
{
    private readonly RoleManager<IdentityRole<long>> _roleManager;

    public UpdateRolePermissionsHandler(RoleManager<IdentityRole<long>> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<Result<string>> Handle(UpdateRolePermissionsCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.RoleId.ToString());
        if (role == null)
        {
            return Result<string>.Failure("Role not found.");
        }

        // Get existing permission claims
        var existingClaims = (await _roleManager.GetClaimsAsync(role))
            .Where(c => c.Type == "Permission");

        // Remove existing permission claims
        foreach (var claim in existingClaims)
        {
            await _roleManager.RemoveClaimAsync(role, claim);
        }

        // Add new permission claims
        foreach (var permission in request.Permissions)
        {
            await _roleManager.AddClaimAsync(role, new Claim("Permission", permission));
        }

        return Result<string>.Success($"Role '{role.Name}' permissions updated.");
    }
}

