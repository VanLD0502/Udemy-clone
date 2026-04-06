

using ELearning.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]

public class AdminController : ControllerBase
{
    private readonly UserManager<AppUser> _userManager;
    private readonly RoleManager<IdentityRole<long>> _roleManager;
    public AdminController(UserManager<AppUser> userManager, RoleManager<IdentityRole<long>> roleManager)
    {
        _userManager = userManager;
        _roleManager = roleManager;

    }
    [Authorize(Roles = "Admin, dkđk")]
    [HttpGet("dashboard-stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        return Ok("Hello");
    }

    [HttpGet]
    public async Task<IActionResult> GetUserRoles()
    {
        var roles = _roleManager.Roles.ToList();

        return Ok(roles);
    }

}