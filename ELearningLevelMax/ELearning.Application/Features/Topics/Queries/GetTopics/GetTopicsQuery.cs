using System.Linq.Expressions;
using ELearning.Application.Common;
using ELearning.Application.IRepositories;
using ELearning.Domain.Entities;
using MediatR;

namespace ELearning.Application.Features.Topics.Queries.GetTopics;

public record GetTopicsQuery(string? SearchTerm, List<long>? TopicIds = null) : IRequest<Result<List<TopicDto>>>;

public class TopicDto
{
    public long Id { get; set; }
    public string Name { get; set; } = null!;
}

public class GetTopicsHandler : IRequestHandler<GetTopicsQuery, Result<List<TopicDto>>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetTopicsHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<List<TopicDto>>> Handle(GetTopicsQuery request, CancellationToken cancellationToken)
    {
        // Thực tế, chúng ta sẽ dùng GetSelectAsync trên CourseTopic để lấy các Topics tiềm năng
        // Lọc các Topic liên quan đến SearchTerm hoặc các Topic đang chọn
        var availableTopics = await _unitOfWork.Repository<CourseTopic>().GetSelectAsync(
            selector: ct => new TopicDto { Id = ct.TopicId, Name = ct.Topic.Name },
            predicate: ct => (request.SearchTerm == null || ct.Course.Title!.ToLower().Contains(request.SearchTerm.ToLower()) || ct.Course.Subtitle!.ToLower().Contains(request.SearchTerm.ToLower()))
                         && (request.TopicIds == null || request.TopicIds.Count == 0 || ct.Course.CourseTopics.Any(x => request.TopicIds.Contains(x.TopicId))), 
            distinct: true,
            cancellationToken: cancellationToken
        );

        // Đảm bảo các topic đang chọn luôn xuất hiện trong danh sách (để user có thể bỏ chọn)
        if (request.TopicIds != null && request.TopicIds.Any())
        {
            var selectedTopics = await _unitOfWork.Repository<Topic>().GetSelectAsync(
                selector: t => new TopicDto { Id = t.Id, Name = t.Name },
                predicate: t => request.TopicIds.Contains(t.Id),
                cancellationToken: cancellationToken
            );

            foreach (var st in selectedTopics)
            {
                if (!availableTopics.Any(t => t.Id == st.Id))
                {
                    availableTopics.Add(st);
                }
            }
        }

        return Result<List<TopicDto>>.Success(availableTopics.OrderBy(t => t.Name).ToList());
    }
}

