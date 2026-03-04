// using System.Security.Claims;
// using ELearning.DTOs.Response.Exam;
// using ELearning.Interfaces;
// using ELearning.Models.Common;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;

// namespace ELearning.Controllers;

// [ApiController]
// [Route("api/exams/comments")]
// public class ExamCommentController : ControllerBase
// {
//     private readonly IExamCommentService _examCommentService;

//     public ExamCommentController(IExamCommentService examCommentService)
//     {
//         _examCommentService = examCommentService;
//     }

//     [HttpPost]
//     [Authorize]
//     public async Task<IActionResult> AddExamComment([FromBody] CreateExamCommentDto examCommentDto)
//     {
//         examCommentDto.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//         var result = await _examCommentService.AddExamCommentAsync(examCommentDto);
//         if (result.IsSuccess)
//         {
//             return Ok(result);
//         }
//         return BadRequest(result);
//     }

//     [HttpGet("{examId}")]
//     public async Task<IActionResult> GetExamComments(Guid examId, [FromQuery] PaginationQuery query)
//     {
//         var result = await _examCommentService.GetExamCommentsAsync(examId, query);
//         if (result.IsSuccess)
//         {
//             return Ok(result);
//         }
//         return BadRequest(result);
//     }
// }