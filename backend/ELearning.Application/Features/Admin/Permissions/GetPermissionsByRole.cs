using ELearning.Application.Common;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Admin.Permissions;

public record GetPermissionsByRoleQuery(long RoleId) : IRequest<Result<List<string>>>;

public class GetPermissionsByRoleHandler : IRequestHandler<GetPermissionsByRoleQuery, Result<List<string>>>
{
    private readonly RoleManager<IdentityRole<long>> _roleManager;

    public GetPermissionsByRoleHandler(RoleManager<IdentityRole<long>> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<Result<List<string>>> Handle(GetPermissionsByRoleQuery request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.RoleId.ToString());
        if (role == null)
        {
            return Result<List<string>>.Failure("Role not found.");
        }

        var claims = await _roleManager.GetClaimsAsync(role);
        var permissions = claims
            .Where(c => c.Type == "Permission")
            .Select(c => c.Value)
            .ToList();

        return Result<List<string>>.Success(permissions);
    }
}

