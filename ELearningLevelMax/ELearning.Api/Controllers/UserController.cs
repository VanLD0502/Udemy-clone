// using System.Security.Claims;
// using ELearning.Domain.Entities;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Identity;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;

// namespace ELearning.Controllers;


// [ApiController]
// [Route("api/users")]
// [Authorize]
// public class UserController : ControllerBase
// {
//     private readonly UserManager<AppUser> _userManager;
//     private readonly MediaService _cloudinaryService;

//     public UserController(UserManager<AppUser> userManager, MediaService cloudinaryService)
//     {
//         _userManager = userManager;
//         _cloudinaryService = cloudinaryService;
//     }
//     [HttpGet]
//     public async Task<IActionResult> GetUserInfo()
//     {
//         var user = await _userManager.Users.FirstOrDefaultAsync(u => u.Id == User.FindFirstValue(ClaimTypes.NameIdentifier));
//         if (user == null)
//         {
//             return BadRequest("User not found");
//         }

//         return Ok(new
//         {
//             UserId = user.Id,
//             UserName = user.UserName,
//             DisplayName = user.FirstName + " " + user.LastName,
//             Email = user.Email,
//             AvatarUrl = user.AvatarUrl
//         });

//     }

//     [HttpPost("me/avatars")]
//     public async Task<IActionResult> UploadAvatar([FromForm] IFormFile avatar)
//     {
//         if (avatar == null || avatar.Length == 0)
//         {
//             return BadRequest("No file uploaded");
//         }

//         var allowed = new[] { "image/jpeg", "image/png", "image/webp" };

//         if (!allowed.Contains(avatar.ContentType.ToLower()))
//         {
//             return BadRequest("Invalid file type");
//         }

//         if (avatar.Length > 2 * 1024 * 1024)
//         {
//             return BadRequest("File size exceeds limit of 2MB");
//         }

//         var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//         var user = await _userManager.FindByIdAsync(userId!);

//         if (user == null)
//         {
//             return BadRequest("User not found");
//         }

//         if (!string.IsNullOrEmpty(user.AvatarPublicId))
//         {
//             // Delete old avatar
//             // Assume CloudinaryService is injected and available as _cloudinaryService
//             await _cloudinaryService.DestroyAsync(user.AvatarPublicId);
//         }

//         // Upload new avatar
//         var uploadResult = await _cloudinaryService.UploadTmpImageAsync(avatar, "avatars");

//         user.AvatarUrl = uploadResult.SecureUrl.ToString();
//         user.AvatarPublicId = uploadResult.PublicId;

//         await _userManager.UpdateAsync(user);

//         return Ok(new
//         {
//             AvatarUrl = user.AvatarUrl
//         });
//     }

//     [HttpDelete("me/avatar")]
//     public async Task<IActionResult> DeleteAvatar()
//     {
//         var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

//         if (userId == null)
//         {
//             return BadRequest("User not found");
//         }

//         var user = await _userManager.FindByIdAsync(userId);
//         if (user == null)
//         {
//             return BadRequest("User not found");
//         }

//         if (string.IsNullOrEmpty(user.AvatarPublicId))
//         {
//             return BadRequest("No avatar to delete");
//         }

//         await _cloudinaryService.DestroyAsync(user.AvatarPublicId);
//         user.AvatarUrl = null;
//         user.AvatarPublicId = null;
//         await _userManager.UpdateAsync(user);
//         return Ok();
//     }

// };

