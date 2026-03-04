using ELearning.Application.Common;
using ELearning.Application.DTOs;
using ELearning.Domain.Common;

namespace ELearning.Application.Interfaces;

public interface IExamCommentService
{
    Task<Result<List<ExamCommentDto>>> GetExamCommentsAsync(Guid examId, PaginationQuery query);
    Task<Result<string>> AddCommentAsync(Guid examId, string userId, string content);
}