// using System.Security.Claims;
// using System.Text.Encodings.Web;
// using System.Text.Json;
// using ELearning.Context;
// using ELearning.DTOs.Request;
// using ELearning.DTOs.Request.Quiz;
// using ELearning.Helper;
// using ELearning.Models;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using Microsoft.Extensions.WebEncoders.Testing;

// namespace ELearning.Controllers;

// [ApiController]
// [Route("api/exams")]
// public class ExamController : ControllerBase
// {
//     private readonly AppDbContext _context;
//     private readonly MediaService _cloudinaryService;

//     public ExamController(
//         AppDbContext context,
//         MediaService cloudinaryService)
//     {
//         _context = context;
//         _cloudinaryService = cloudinaryService;
//     }

//     private string UserId =>
//         User.FindFirstValue(ClaimTypes.NameIdentifier)!;

//     [HttpGet]
//     public async Task<IActionResult> GetPublicExams()
//     {
//         var exams = await _context.Exams
//             .Where(e => e.IsPublic)
//             .OrderByDescending(e => e.CreatedAt)
//             .Select(e => new
//             {
//                 e.Id,
//                 e.Title,
//                 e.DurationMinutes,
//                 e.QuestionCount,
//                 e.CreatedAt,
//                 e.ThumbnailUrl
//             })
//             .ToListAsync();

//         return Ok(exams);
//     }

//     [HttpGet("{examId:guid}")]
//     public async Task<IActionResult> GetExamById(Guid examId)
//     {
//         var exam = await _context.Exams
//             .Include(e => e.Creator)
//             .Where(e => e.Id == examId)
//             .Select(e => new
//             {
//                 e.Id,
//                 e.Title,
//                 e.Description,
//                 e.DurationMinutes,
//                 e.IsPublic,
//                 e.IsPasswordRequired,
//                 e.QuestionCount,
//                 e.RawText,
//                 e.ThumbnailUrl,
//                 CreatedAt = e.CreatedAt.ToString("O"),
//                 Creator = e.Creator!.FirstName + " " + e.Creator!.LastName
//             })
//             .FirstOrDefaultAsync();

//         if (exam == null)
//             return NotFound(new { message = "Exam not found" });

//         return Ok(exam);
//     }

//     // ====================== Recommend ======================

//     [HttpGet("recommend")]
//     [Authorize]
//     public async Task<IActionResult> GetRecommendExams()
//     {
//         var exams = await _context.Exams
//             .Where(e => e.CreatedBy != UserId && e.IsPublic)
//             .OrderByDescending(e => e.CreatedAt)
//             .Take(10)
//             .Select(e => new
//             {
//                 e.Id,
//                 e.Title,
//                 e.DurationMinutes,
//                 e.TotalScore,
//                 e.QuestionCount,
//                 Creator = e.Creator!.FirstName + " " + e.Creator!.LastName,
//                 e.CreatedAt
//             })
//             .ToListAsync();

//         return Ok(exams);
//     }
// }
