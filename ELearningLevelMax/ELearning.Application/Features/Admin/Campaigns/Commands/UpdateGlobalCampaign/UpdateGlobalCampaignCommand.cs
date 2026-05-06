using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Commands.UpdateGlobalCampaign;

public class UpdateGlobalCampaignRequest
{
    public long BannerId { get; set; }
    public string Title { get; set; } = null!;
    public string Subtitle { get; set; } = null!;
    public string ImageKey { get; set; } = null!;
    public string? LinkUrl { get; set; }
    
    // Coupon info
    public string CouponCode { get; set; } = null!;
    public decimal DiscountValue { get; set; }
    public CouponType CouponType { get; set; }
    
    // Common info
    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public bool IsActive { get; set; }
}

public record UpdateGlobalCampaignCommand(UpdateGlobalCampaignRequest Dto) : IRequest<Result<bool>>;

public class UpdateGlobalCampaignHandler : IRequestHandler<UpdateGlobalCampaignCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;

    public UpdateGlobalCampaignHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<bool>> Handle(UpdateGlobalCampaignCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var banner = await _unitOfWork.Repository<Banner>().GetByIdAsync(request.Dto.BannerId);
            if (banner == null) return Result<bool>.Failure("Banner not found.");

            // Rule: Only one active global campaign
            if (request.Dto.IsActive && !banner.IsActive)
            {
                var activeBanners = await _unitOfWork.Repository<Banner>().GetAllAsync(b => b.IsActive && b.Id != banner.Id);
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
            }

            // Update Banner
            banner.Title = request.Dto.Title;
            banner.Subtitle = request.Dto.Subtitle;
            banner.ImageKey = request.Dto.ImageKey;
            banner.LinkUrl = request.Dto.LinkUrl;
            banner.IsActive = request.Dto.IsActive;
            banner.StartDate = request.Dto.StartDate;
            banner.EndDate = request.Dto.ExpiryDate;
            banner.CouponCode = request.Dto.CouponCode.ToUpper();

            // Find or create Coupon
            Coupon? coupon = null;
            if (banner.CouponId.HasValue)
            {
                coupon = await _unitOfWork.Repository<Coupon>().GetByIdAsync(banner.CouponId.Value);
            }
            
            if (coupon == null)
            {
                coupon = new Coupon { CreatedAt = DateTime.UtcNow };
                _unitOfWork.Repository<Coupon>().Add(coupon);
            }

            coupon.Code = request.Dto.CouponCode.ToUpper();
            coupon.DiscountValue = request.Dto.DiscountValue;
            coupon.Type = request.Dto.CouponType;
            coupon.StartDate = request.Dto.StartDate;
            coupon.ExpiryDate = request.Dto.ExpiryDate;
            coupon.IsActive = request.Dto.IsActive;
            coupon.CourseId = null; // Global

            banner.Coupon = coupon;

            _unitOfWork.Repository<Banner>().Update(banner);
            _unitOfWork.Repository<Coupon>().Update(coupon);
            
            await _unitOfWork.SaveChangesAsync();

            return Result<bool>.Success(true, "Global campaign updated successfully.");
        }
        catch (Exception ex)
        {
            return Result<bool>.Failure($"Failed to update global campaign: {ex.Message}");
        }
    }
}
