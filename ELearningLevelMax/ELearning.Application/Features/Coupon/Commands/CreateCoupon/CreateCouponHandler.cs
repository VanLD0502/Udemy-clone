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
    public DateTime EndiryDate { get; set; }
}
public record CreateCouponCommand(long CourseId, CreateCouponRequest dto) : IRequest<Result<string>>;

public record CreateCouponHandler : IRequestHandler<CreateCouponCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICacheService _cacheService;

    public CreateCouponHandler(IUnitOfWork unitOfWork, ICouponService redisCouponService, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _cacheService = cacheService;
    }


    public async Task<Result<string>> Handle(CreateCouponCommand request, CancellationToken cancellationToken)
    {
        var course = await _unitOfWork.Repository<Course>().GetByIdAsync(request.CourseId);
        if (course == null)
            return Result<string>.Failure("Khóa học không tồn tại");

        if (!course.IsPaid.GetValueOrDefault())
        {
            return Result<string>.Failure("Không thể tạo mã giảm giá cho khóa học miễn phí hoặc chưa được định giá");
        }
        var existingCode = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.dto.Code);
        if (existingCode != null)
            return Result<string>.Failure("Mã giảm giá đã tồn tại");

        var coupon = new Coupon()
        {
            Code = request.dto.Code ?? Guid.NewGuid().ToString("N"),
            CourseId = request.CourseId,
            DiscountValue = request.dto.DiscountValue,
            UsageLimit = request.dto.UsageLimit <= 0 ? 0 : request.dto.UsageLimit,
            StartDate = request.dto.StartDate,
            ExpiryDate = request.dto.EndiryDate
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