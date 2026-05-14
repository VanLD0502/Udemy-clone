using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Commands.CreateGlobalCampaign;

public class CreateGlobalCampaignRequest
{
    // Banner info
    public string Title { get; set; } = null!;
    public string Subtitle { get; set; } = null!;
    public string ImageKey { get; set; } = null!;
    public string? LinkUrl { get; set; }
    
    // Coupon info
    public string CouponCode { get; set; } = null!;
    public decimal DiscountValue { get; set; }
    public CouponType CouponType { get; set; }
    public int UsageLimit { get; set; }
    
    // Common info
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
}

public record CreateGlobalCampaignCommand(CreateGlobalCampaignRequest Dto) : IRequest<Result<long>>;

public class CreateGlobalCampaignHandler : IRequestHandler<CreateGlobalCampaignCommand, Result<long>>
{
    private readonly IUnitOfWork _unitOfWork;

    public CreateGlobalCampaignHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<long>> Handle(CreateGlobalCampaignCommand request, CancellationToken cancellationToken)
    {
        try
        {
            // 0. Deactivate existing global campaigns (Banners and Coupons without CourseId)
            var activeBanners = await _unitOfWork.Repository<Banner>().GetAllAsync(b => b.IsActive);
            foreach (var b in activeBanners)
            {
                b.IsActive = false;
                _unitOfWork.Repository<Banner>().Update(b);
            }

            var activeGlobalCoupons = await _unitOfWork.Repository<Coupon>().GetAllAsync(c => c.IsActive && c.CourseId == null);
            foreach (var c in activeGlobalCoupons)
            {
                c.IsActive = false;
                _unitOfWork.Repository<Coupon>().Update(c);
            }

            // 1. Create Global Coupon
            var coupon = new Coupon
            {
                Code = request.Dto.CouponCode.ToUpper(),
                DiscountValue = request.Dto.DiscountValue,
                Type = request.Dto.CouponType,
                InstructorId = null, // Admin created
                CourseId = null,     // Global
                UsageLimit = 0,      // Unlimited as requested
                UsedCount = 0,
                StartDate = request.Dto.StartDate,
                ExpiryDate = request.Dto.ExpiryDate,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _unitOfWork.Repository<Coupon>().Add(coupon);

            // 2. Create Banner linked to Coupon
            var banner = new Banner
            {
                Title = request.Dto.Title,
                Subtitle = request.Dto.Subtitle,
                ImageKey = request.Dto.ImageKey,
                LinkUrl = request.Dto.LinkUrl,
                CouponCode = coupon.Code,
                Coupon = coupon, // Formal relationship
                IsActive = true,
                DisplayOrder = 0,
                StartDate = request.Dto.StartDate,
                EndDate = request.Dto.ExpiryDate,
                CreatedAt = DateTime.UtcNow
            };

            _unitOfWork.Repository<Banner>().Add(banner);

            // EF Core bọc SaveChanges trong một transaction mặc định nếu dùng chung DbContext
            await _unitOfWork.SaveChangesAsync();

            return Result<long>.Success(banner.Id, "Global campaign created successfully with coupon and banner.");
        }
        catch (Exception ex)
        {
            return Result<long>.Failure($"Failed to create global campaign: {ex.Message}");
        }
    }
}
