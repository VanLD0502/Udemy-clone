// using System.Security.Claims;
// using System.Text.Json;
// using ELearning.Context;
// using ELearning.DTOs.Response.Exam;
// using ELearning.Models.Entities;
// using Mapster;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;

// namespace ELearning.Controllers;

// [ApiController]
// [Route("api/exams")]
// [Authorize]
// public class ExamAttemptsController : ControllerBase
// {
//     private readonly AppDbContext _context;

//     public ExamAttemptsController(AppDbContext context)
//     {
//         _context = context;
//     }

//     [HttpPost("{examId}/attempts")]
//     public async Task<IActionResult> AttemptExam(Guid examId)
//     {
//         var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

//         var exam = await _context.Exams.FindAsync(examId);
//         if (exam == null)
//         {
//             return NotFound(new { Message = "Exam not found." });
//         }

//         var existingAttempt = await _context.AttemptExams.OrderByDescending(a => a.StartedAt)
//         .FirstOrDefaultAsync(a => a.ExamId == examId
//                                && a.UserId == userId); //Tìm lần gần nhất.

//         if (existingAttempt != null && existingAttempt.CompletedAt == null)
//         {
//             return Ok(new
//             {
//                 existingAttempt.Id,
//                 existingAttempt.StartedAt,
//                 exam.ContentJson,
//                 existingAttempt.AnswersJson,
//                 exam.DurationMinutes
//             });
//         }

//         var attemptExam = new AttemptExam
//         {
//             ExamId = examId,
//             UserId = userId!,
//             StartedAt = DateTime.UtcNow
//         };

//         _context.AttemptExams.Add(attemptExam);
//         await _context.SaveChangesAsync();

//         return Ok(new
//         {
//             attemptExam.Id,
//             attemptExam.StartedAt,
//             exam.ContentJson,
//             exam.DurationMinutes
//         });
//     }

//     [HttpPut("{attemptId}/attempts/complete")]
//     public async Task<IActionResult> CompleteExamAttempt([FromRoute] Guid attemptId, [FromBody] AnswerSubmission answers)
//     {
//         var attemptExam = await _context.AttemptExams.FindAsync(attemptId);
//         if (attemptExam == null)
//         {
//             return NotFound(new { Message = "Exam attempt not found." });
//         }

//         if (attemptExam.CompletedAt != null)
//         {
//             return BadRequest(new { Message = "This exam attempt has already been completed." });
//         }

//         if (attemptExam.UserId != User.FindFirstValue(ClaimTypes.NameIdentifier))
//         {
//             return Forbid();
//         }

//         attemptExam.AnswersJson = answers.Answers != null ? JsonSerializer.Serialize(answers.Answers) : "{}";
//         attemptExam.CompletedAt = DateTime.UtcNow;

//         // Here you would typically calculate the score based on the answers
//         // For simplicity, we'll set it to a fixed value
//         attemptExam.Score = 80; // Placeholder score

//         _context.AttemptExams.Update(attemptExam);
//         await _context.SaveChangesAsync();

//         return Ok(new
//         {
//             attemptExam.Id,
//             attemptExam.StartedAt,
//             attemptExam.CompletedAt,
//             attemptExam.Score,
//             attemptExam.AnswersJson
//         });
//     }

//     [HttpGet("{examId}/leaderboard")]
//     public async Task<IActionResult> GetExamLeaderboard(Guid examId)
//     {
//         var leaderboard = await _context.AttemptExams
//             .Where(a => a.ExamId == examId && a.CompletedAt != null)
//             .OrderByDescending(a => a.Score)
//             .ThenBy(a => a.CompletedAt)
//             .ProjectToType<ExamLeaderboardDto>()
//             .ToListAsync();

//         return Ok(leaderboard);
//     }

// }

// public class AnswerSubmission
// {
//     public string[] Answers { get; set; } = Array.Empty<string>();
// }

// //48160904