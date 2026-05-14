using ELearning.Application.Common;
using ELearning.Application.Interfaces;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Commands.DeleteBanner;

public record DeleteBannerCommand(long Id) : IRequest<Result<bool>>;

public class DeleteBannerHandler : IRequestHandler<DeleteBannerCommand, Result<bool>>
{
    private readonly IUnitOfWork _unitOfWork;

    public DeleteBannerHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<bool>> Handle(DeleteBannerCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var banner = await _unitOfWork.Repository<Banner>().GetByIdAsync(request.Id);
            if (banner == null) return Result<bool>.Failure("Banner not found.");

            banner.IsActive = false; // Soft delete
            _unitOfWork.Repository<Banner>().Update(banner);
            await _unitOfWork.SaveChangesAsync();

            return Result<bool>.Success(true, "Banner deactivated successfully.");
        }
        catch (Exception ex)
        {
            return Result<bool>.Failure($"Failed to deactivate banner: {ex.Message}");
        }
    }
}
