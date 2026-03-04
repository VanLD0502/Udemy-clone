
using System.Security.Permissions;
using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Models.Entities;
using MediatR;
using Microsoft.VisualBasic;


public class CreateCouponRequest
{
    public string CreatedBy { get; set; } = null!;
    public string? Code { get; set; } = null!;
    public Guid? CourseId { get; set; }
    public decimal DiscountValue { get; set; }
    public CouponType Type { get; set; } = CouponType.Manual;
    public int UsageLimit { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
}
public record CreateCouponCommand(CreateCouponRequest dto) : IRequest<Result<string>>;

public record CreateCouponHandler : IRequestHandler<CreateCouponCommand, Result<string>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICouponService _redisCouponService;

    public CreateCouponHandler(IUnitOfWork unitOfWork, ICouponService redisCouponService)
    {
        _unitOfWork = unitOfWork;
        _redisCouponService = redisCouponService;
    }


    public async Task<Result<string>> Handle(CreateCouponCommand request, CancellationToken cancellationToken)
    {
        var existingCode = await _unitOfWork.Repository<Coupon>().FirstOrDefaultAsync(c => c.Code == request.dto.Code);

        if (existingCode != null)
            return Result<string>.Failure("Mã giảm giá đã tồn tại");

        if (request.dto.Code == null && request.dto.Type == CouponType.Manual)
            return Result<string>.Failure("Manual coupons must have a code.");

        var coupon = new Coupon()
        {
            Id = Guid.NewGuid(),
            Code = request.dto.Code ?? Guid.NewGuid().ToString("N"),
            CourseId = request.dto.CourseId,
            Type = request.dto.Type,
            DiscountValue = request.dto.DiscountValue,
            UsageLimit = request.dto.UsageLimit,
            StartDate = request.dto.StartDate ?? DateTime.Now,
            ExpiryDate = request.dto.ExpiryDate
        };
        _unitOfWork.Repository<Coupon>().Add(coupon);
        await _unitOfWork.SaveChangesAsync();

        if (coupon.Type != CouponType.Manual)
        {
            await _redisCouponService.AddCouponAsync(coupon);
        }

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