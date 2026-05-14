using ELearning.Application.Features.Admin.DTOs;
using ELearning.Application.Common;

using MapsterMapper;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Application.Features.Admin.Roles;

public record GetRolesQuery : IRequest<Result<List<RoleDto>>>;

public class GetRolesHandler : IRequestHandler<GetRolesQuery, Result<List<RoleDto>>>
{
    private readonly RoleManager<IdentityRole<long>> _roleManager;
    private readonly IMapper _mapper;

    public GetRolesHandler(RoleManager<IdentityRole<long>> roleManager, IMapper mapper)
    {
        _roleManager = roleManager;
        _mapper = mapper;
    }

    public Task<Result<List<RoleDto>>> Handle(GetRolesQuery request, CancellationToken cancellationToken)
    {
        var roles = _roleManager.Roles.ToList();
        var roleDtos = _mapper.Map<List<RoleDto>>(roles);
        return Task.FromResult(Result<List<RoleDto>>.Success(roleDtos));
    }
}




