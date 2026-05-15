using ELearning.Application.Features.Instructors.DTOs;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Domain.Enums;
using MediatR;

namespace ELearning.Application.Features.Instructors.Queries.GetStatisticsOverview;

public record GetStatisticsOverviewQuery : IRequest<Result<StatisticsOverviewDto>>;

public class GetStatisticsOverviewHandler : IRequestHandler<GetStatisticsOverviewQuery, Result<StatisticsOverviewDto>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IIdentityService _identityService;
    private readonly IInstructorRevenueService _revenueService;

    public GetStatisticsOverviewHandler(
        IUnitOfWork unitOfWork, 
        IIdentityService identityService, 
        IInstructorRevenueService revenueService)
    {
        _unitOfWork = unitOfWork;
        _identityService = identityService;
        _revenueService = revenueService;
    }

    public async Task<Result<StatisticsOverviewDto>> Handle(GetStatisticsOverviewQuery request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();

        // Count Total Courses
        var totalCourses = await _unitOfWork.Repository<Course>()
            .CountAsync(c => c.InstructorId == instructorId);

        // Count Total Students (unique enrolled users across all instructor's courses)
        var courses = await _unitOfWork.Repository<Course>().GetAllAsync(c => c.InstructorId == instructorId);
        var courseIds = courses.Select(c => c.Id).ToList();
        
        var enrollmentsCount = await _unitOfWork.Repository<Enrollment>().CountAsync(e => courseIds.Contains(e.CourseId));
        var totalStudents = enrollmentsCount;

        // Revenue calculations
        var balances = await _revenueService.GetBalancesAsync(instructorId);
        var now = DateTime.UtcNow;
        var monthlyEarnings = await _revenueService.CalculateMonthlyEarningsAsync(instructorId, now.Year, now.Month);

        // Total Refunded
        var totalRefunded = await _unitOfWork.Repository<WalletTransaction>()
            .GetAllAsync(t => t.Wallet.InstructorId == instructorId && t.Type == TransactionType.Refund);
        var totalRefundedAmount = totalRefunded.Sum(t => t.Amount);

        var dto = new StatisticsOverviewDto
        {
            TotalCourses = totalCourses,
            TotalStudents = totalStudents,
            TotalEarnings = balances.TotalEarnings,
            AvailableBalance = balances.AvailableBalance,
            PendingBalance = balances.PendingBalance,
            TotalRefunded = Math.Abs(totalRefundedAmount), // Refund amount might be negative in some systems, but we want positive for display
            MonthlyEarnings = monthlyEarnings
        };

        return Result<StatisticsOverviewDto>.Success(dto);
    }
}


