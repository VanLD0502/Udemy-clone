using ELearning.Application.Common;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Admin.Roles;

public record CreateRoleCommand(string RoleName) : IRequest<Result<string>>;

public class CreateRoleHandler : IRequestHandler<CreateRoleCommand, Result<string>>
{
    private readonly RoleManager<IdentityRole<long>> _roleManager;

    public CreateRoleHandler(RoleManager<IdentityRole<long>> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<Result<string>> Handle(CreateRoleCommand request, CancellationToken cancellationToken)
    {
        if (await _roleManager.RoleExistsAsync(request.RoleName))
        {
            return Result<string>.Failure("Role already exists.");
        }

        var res = await _roleManager.CreateAsync(new IdentityRole<long>(request.RoleName));
        if (res.Succeeded)
        {
            return Result<string>.Success($"Role '{request.RoleName}' created.");
        }

        return Result<string>.Failure(string.Join(", ", res.Errors.Select(e => e.Description)));
    }
}

