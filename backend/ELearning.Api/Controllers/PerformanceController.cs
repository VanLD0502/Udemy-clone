using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ELearning.Infrastructure.Context;
using Dapper;
using Microsoft.Data.SqlClient;
using System.Diagnostics;
using ELearning.Domain.Entities;

namespace ELearning.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PerformanceController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly string _connectionString;

    public PerformanceController(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
        _connectionString = _configuration.GetConnectionString("SqlServer") ?? "";
    }

    [HttpGet("benchmark")]
    public async Task<IActionResult> RunBenchmark()
    {
        var results = new List<object>();

        // 1. EF Core Tracking (Select *)
        results.Add(await MeasureAsync("EF Core Tracking (Select *)", async () => {
            return await _context.StudentReviews.ToListAsync();
        }));

        // 2. EF Core NoTracking (Select *)
        results.Add(await MeasureAsync("EF Core NoTracking (Select *)", async () => {
            return await _context.StudentReviews.AsNoTracking().ToListAsync();
        }));

        // 3. Dapper (Select *)
        results.Add(await MeasureAsync("Dapper (Select *)", async () => {
            using var conn = new SqlConnection(_connectionString);
            return (await conn.QueryAsync<StudentReview>("SELECT * FROM StudentReviews")).ToList();
        }));

        // 4. EF Core Select 1 Column (Comment)
        results.Add(await MeasureAsync("EF Core (Select 1 Column)", async () => {
            return await _context.StudentReviews.Select(r => r.Comment).ToListAsync();
        }));

        // 5. Dapper Select 1 Column (Comment)
        results.Add(await MeasureAsync("Dapper (Select 1 Column)", async () => {
            using var conn = new SqlConnection(_connectionString);
            return (await conn.QueryAsync<string>("SELECT Comment FROM StudentReviews")).ToList();
        }));

        return Ok(new {
            TotalRecords = await _context.StudentReviews.CountAsync(),
            Results = results
        });
    }

    private async Task<object> MeasureAsync(string label, Func<Task<object>> action)
    {
        // Garbage Collection trước khi đo để công bằng
        GC.Collect();
        GC.WaitForPendingFinalizers();
        GC.Collect();

        var sw = Stopwatch.StartNew();
        var data = await action();
        sw.Stop();

        return new
        {
            Method = label,
            TimeMs = sw.ElapsedMilliseconds,
            DataSize = GetSize(data)
        };
    }

    private string GetSize(object data)
    {
        if (data is System.Collections.ICollection col) return $"{col.Count} items";
        return "Unknown";
    }
}
