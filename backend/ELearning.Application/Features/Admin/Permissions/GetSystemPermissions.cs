using ELearning.Application.Common;
using ELearning.Application.Common.Security;
using MediatR;
using System.Reflection;

namespace ELearning.Application.Features.Admin.Permissions;

public record GetSystemPermissionsQuery : IRequest<Result<List<string>>>;

public class GetSystemPermissionsHandler : IRequestHandler<GetSystemPermissionsQuery, Result<List<string>>>
{
    public Task<Result<List<string>>> Handle(GetSystemPermissionsQuery request, CancellationToken cancellationToken)
    {
        var permissions = new List<string>();
        var nestedTypes = typeof(Common.Security.Permissions).GetNestedTypes(BindingFlags.Public | BindingFlags.Static);

        foreach (var type in nestedTypes)
        {
            var fields = type.GetFields(BindingFlags.Public | BindingFlags.Static | BindingFlags.FlattenHierarchy);
            foreach (var field in fields)
            {
                if (field.IsLiteral && !field.IsInitOnly && field.FieldType == typeof(string))
                {
                    var value = field.GetValue(null)?.ToString();
                    if (value != null)
                    {
                        permissions.Add(value);
                    }
                }
            }
        }

        return Task.FromResult(Result<List<string>>.Success(permissions));
    }
}

