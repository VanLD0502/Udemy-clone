using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Admin.Campaigns.Commands.CreateBanner;

public class CreateBannerRequest
{
    public string Title { get; set; } = null!;
    public string Subtitle { get; set; } = null!;
    public string ImageKey { get; set; } = null!;
    public string? LinkUrl { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

public record CreateBannerCommand(CreateBannerRequest Dto) : IRequest<Result<long>>;

public class CreateBannerHandler : IRequestHandler<CreateBannerCommand, Result<long>>
{
    private readonly IUnitOfWork _unitOfWork;

    public CreateBannerHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<long>> Handle(CreateBannerCommand request, CancellationToken cancellationToken)
    {
        var banner = new Banner
        {
            Title = request.Dto.Title,
            Subtitle = request.Dto.Subtitle,
            ImageKey = request.Dto.ImageKey,
            LinkUrl = request.Dto.LinkUrl,
            DisplayOrder = request.Dto.DisplayOrder,
            IsActive = true,
            StartDate = request.Dto.StartDate,
            EndDate = request.Dto.EndDate,
            CreatedAt = DateTime.UtcNow
        };

        _unitOfWork.Repository<Banner>().Add(banner);
        await _unitOfWork.SaveChangesAsync();

        return Result<long>.Success(banner.Id);
    }
}
