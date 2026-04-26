
namespace ELearning.Infrastructure.Repositories;

using Dapper;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Application.IRepositories;
using ELearning.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

public class CurriculumRepository : ICurriculumRepository
{
    private readonly AppDbContext _context;

    public CurriculumRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<HashSet<string>> GetValidContentKeysAsync(long courseId)
    {
        var connection = _context.Database.GetDbConnection();

        // Lấy connection mở
        if (connection.State == System.Data.ConnectionState.Closed)
            await connection.OpenAsync();

        string sql = @"
        SELECT Id, 'lecture' as Class FROM Lectures WHERE CourseId = @Cid
        UNION ALL
        SELECT Id, 'chapter' as Class FROM Chapters WHERE CourseId = @Cid
        UNION ALL
        SELECT Id, 'quiz' as Class FROM Quizzes WHERE CourseId = @Cid";

        var result = await connection.QueryAsync<(long Id, string Class)>(sql, new { Cid = courseId });

        return result.Select(x => $"{x.Class.ToLower()}-{x.Id}").ToHashSet();
    }
}