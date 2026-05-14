using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Commands.UpdateBanner;

public class UpdateBannerRequest
{
    public long Id { get; set; }
    public string Title { get; set; } = null!;
    public string Subtitle { get; set; } = null!;
    public string ImageKey { get; set; } = null!;
    public string? LinkUrl { get; set; }
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public long? CouponId { get; set; }
}

public record UpdateBannerCommand(UpdateBannerRequest Dto) : IRequest<Result<bool>>;

public class UpdateBannerHandler : IRequestHandler<UpdateBannerCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;

    public UpdateBannerHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<bool>> Handle(UpdateBannerCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var banner = await _unitOfWork.Repository<Banner>().GetByIdAsync(request.Dto.Id);
            if (banner == null) return Result<bool>.Failure("Banner not found.");

            // Rule: Only one active global banner
            if (request.Dto.IsActive && !banner.IsActive)
            {
                var activeBanners = await _unitOfWork.Repository<Banner>().GetAllAsync(b => b.IsActive && b.Id != banner.Id);
                foreach (var b in activeBanners)
                {
                    b.IsActive = false;
                    _unitOfWork.Repository<Banner>().Update(b);
                }
            }

            banner.Title = request.Dto.Title;
            banner.Subtitle = request.Dto.Subtitle;
            banner.ImageKey = request.Dto.ImageKey;
            banner.LinkUrl = request.Dto.LinkUrl;
            banner.IsActive = request.Dto.IsActive;
            banner.DisplayOrder = request.Dto.DisplayOrder;
            banner.StartDate = request.Dto.StartDate;
            banner.EndDate = request.Dto.EndDate;
            banner.CouponId = request.Dto.CouponId;

            _unitOfWork.Repository<Banner>().Update(banner);
            await _unitOfWork.SaveChangesAsync();

            return Result<bool>.Success(true, "Banner updated successfully.");
        }
        catch (Exception ex)
        {
            return Result<bool>.Failure($"Failed to update banner: {ex.Message}");
        }
    }
}
