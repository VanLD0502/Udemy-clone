using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using ELearning.Models.Entities;
using MediatR;

namespace ELearning.Application.Features.Coupons.Commands.CreateCoupon;

public class CreateCouponRequest
{
    public string? Code { get; set; } = null!;
    public decimal DiscountValue { get; set; }
    public int UsageLimit { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
}
public record CreateCouponCommand(long CourseId, CreateCouponRequest dto, CouponType Type) : IRequest<Result<string>>;

public class CreateCouponHandler : IRequestHandler<CreateCouponCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;
    private readonly IIdentityService _identityService;

    public CreateCouponHandler(IUnitOfWork unitOfWork, ICacheService cacheService, IIdentityService identityService)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
        _identityService = identityService;
    }


    public async Task<Result<string>> Handle(CreateCouponCommand request, CancellationToken cancellationToken)
    {
        var instructorId = _identityService.GetUserId();
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
        
        if (course == null)
            return Result<string>.Failure("Khóa học không tồn tại");

        if (course.InstructorId != instructorId)
            return Result<string>.Failure("Bạn không có quyền tạo mã giảm giá cho khóa học này");

        if (!course.IsPaid.GetValueOrDefault())
        {
            return Result<string>.Failure("Không thể tạo mã giảm giá cho khóa học miễn phí hoặc chưa được định giá");
        }

        // Kiểm tra giới hạn 3 coupon mỗi tháng
        var startOfMonth = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
        var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

        var couponsCountThisMonth = await _unitOfWork.Repository<Coupon>().CountAsync(c => 
            c.CourseId == request.CourseId && 
            c.CreatedAt >= startOfMonth && 
            c.CreatedAt <= endOfMonth);

        if (couponsCountThisMonth >= 3)
        {
            return Result<string>.Failure("Bạn đã đạt giới hạn tạo 3 mã giảm giá cho khóa học này trong tháng này");
        }

        var existingCode = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.dto.Code);
        if (existingCode != null)
            return Result<string>.Failure("Mã giảm giá đã tồn tại");

        var coupon = new Coupon()
        {
            Code = request.dto.Code ?? Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper(),
            CourseId = request.CourseId,
            InstructorId = instructorId,
            DiscountValue = request.dto.DiscountValue,
            Type = request.Type,
            UsageLimit = request.dto.UsageLimit <= 0 ? 0 : request.dto.UsageLimit,
            StartDate = request.dto.StartDate,
            ExpiryDate = request.dto.ExpiryDate,
            IsActive = true
        };

        _unitOfWork.Repository<Coupon>().Add(coupon);
        await _unitOfWork.SaveChangesAsync();

        return Result<string>.Success(coupon.Id.ToString());
    }

    public async Task<bool> IsCouponValid(string code, int userId, List<int> cartItemIds)
    {
        var coupon = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == code);

        // 1. Kiểm tra tồn tại và thời hạn
        if (coupon == null || coupon.ExpiryDate < DateTime.Now || !coupon.IsActive) return false;

        return true;
    }
}