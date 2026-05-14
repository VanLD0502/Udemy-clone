using Microsoft.AspNetCore.Authorization;

namespace ELearning.Infrastructure.Security;

public class HasPermissionAttribute : AuthorizeAttribute
{
    public HasPermissionAttribute(string permission) : base(permission)
    {
    }
}

