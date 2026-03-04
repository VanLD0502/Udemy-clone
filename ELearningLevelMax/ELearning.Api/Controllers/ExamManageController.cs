// using System.Security.Claims;
// using System.Text.Encodings.Web;
// using System.Text.Json;
// using ELearning.Context;
// using ELearning.DTOs.Request;
// using ELearning.DTOs.Request.Quiz;
// using ELearning.Helper;
// using ELearning.Models.Common;
// using ELearning.Models.Entities;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;

// namespace ELearning.Controllers;



// [ApiController]
// [Route("api/me/exams")]
// [Authorize]
// public class ExamManageController : ControllerBase
// {
//     private readonly AppDbContext _context;
//     private readonly MediaService _cloudinaryService;

//     public ExamManageController(
//         AppDbContext context,
//         MediaService cloudinaryService)
//     {
//         _context = context;
//         _cloudinaryService = cloudinaryService;
//     }

//     private string UserId =>
//         User.FindFirstValue(ClaimTypes.NameIdentifier)!;

//     [HttpGet]
//     public async Task<IActionResult> GetMyExams(
//         [FromQuery] ExamPaginationParams pParams)
//     {
//         var startTime = DateFilterHelper.GetStartTime(pParams.Filter);

//         var query = _context.Exams
//             .Where(e => e.CreatedBy == UserId && e.CreatedAt >= startTime);

//         var total = await query.CountAsync();

//         var exams = await query
//             .OrderByDescending(e => e.CreatedAt)
//             .Skip((pParams.Page - 1) * pParams.PageSize)
//             .Take(pParams.PageSize)
//             .Select(e => new
//             {
//                 e.Id,
//                 e.Title,
//                 e.Description,
//                 e.DurationMinutes,
//                 e.QuestionCount,
//                 e.IsPublic,
//                 e.CreatedAt,
//                 e.ThumbnailUrl
//             })
//             .ToListAsync();

//         return Ok(new
//         {
//             total,
//             pParams.Page,
//             pParams.PageSize,
//             exams
//         });
//     }

//     [HttpPut("{examId:guid}/publish")]
//     public async Task<IActionResult> PublishExam(Guid examId)
//     {
//         var exam = await _context.Exams.FindAsync(examId);
//         if (exam == null)
//             return NotFound(new { message = "Exam not found" });

//         if (exam.ContentJson != "{}")
//             return BadRequest(new { message = "Exam has been published" });

//         if (string.IsNullOrWhiteSpace(exam.RawText))
//             return BadRequest(new { message = "Raw text is empty" });
//         var questions = QuestionParser.Parse(
//             exam.RawText.Replace("\r\n", "\n").Trim()
//         );

//         var options = new JsonSerializerOptions { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

//         exam.ContentJson = JsonSerializer.Serialize(
//             questions,
//             options
//         );

//         exam.QuestionCount = questions.Count;
//         await _context.SaveChangesAsync();

//         return Ok(new
//         {
//             message = "Exam published successfully",
//             examId = exam.Id
//         });
//     }

//     // ====================== Raw Text ======================

//     [HttpGet("{examId:guid}/rawtext")]
//     public async Task<IActionResult> GetRawText(Guid examId)
//     {

//         var rawText = await _context.Exams
//             .Where(e => e.Id == examId && e.CreatedBy == UserId)
//             .Select(e => e.RawText)
//             .FirstOrDefaultAsync();

//         if (rawText == null)
//             return NotFound(new { message = "Exam not found" });

//         return Ok(rawText);
//     }

//     [HttpPut("{examId:guid}/rawtext")]
//     public async Task<IActionResult> UpdateRawText(
//         Guid examId,
//         [FromBody] RawTextRequest request)
//     {
//         var exam = await _context.Exams.FindAsync(examId);
//         if (exam == null)
//             return NotFound(new { message = "Exam not found" });

//         exam.RawText = request.RawText;
//         await _context.SaveChangesAsync();

//         return Ok("Thanh cong");
//     }

//     [HttpPost]
//     [Authorize]
//     public async Task<IActionResult> CreateExam([FromForm] CreateExamRequest request)
//     {
//         string thumbnailUrl = "";
//         string thumbnailPublicId = "";

//         if (request.ThumbnailImage != null)
//         {
//             var uploadResult = await _cloudinaryService
//                 .UploadTmpImageAsync(request.ThumbnailImage, "thumbnails");

//             thumbnailUrl = uploadResult.SecureUrl.ToString();
//             thumbnailPublicId = uploadResult.PublicId;
//         }

//         var exam = new Exam
//         {
//             Title = request.Title,
//             Description = request.Description,
//             DurationMinutes = request.DurationMinutes,
//             TotalScore = request.TotalScore,
//             IsPublic = request.IsPublic,
//             IsPasswordRequired = request.IsPasswordRequired,
//             HashPassword = request.IsPasswordRequired && !string.IsNullOrEmpty(request.Password)
//                 ? BCrypt.Net.BCrypt.HashPassword(request.Password)
//                 : null,
//             CreatedBy = UserId,
//             CreatedAt = DateTime.UtcNow,
//             QuestionCount = 0,
//             ThumbnailUrl = thumbnailUrl,
//             ThumbnailPublicId = thumbnailPublicId
//         };

//         _context.Exams.Add(exam);
//         await _context.SaveChangesAsync();

//         return Ok("Thanh cong");
//     }
// }