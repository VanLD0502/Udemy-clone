
// using ELearning.Application.Common;
// using ELearning.Application.IRepositories;
// using ELearning.Domain.Entities;
// using MediatR;

// namespace ELearning.Application.Features.Courses.Queries.GetCourseDraftErrors;

// public record GetCourseDraftErrorsQuery(Guid CourseDraftId) : IRequest<Result<List<ReviewError>>>;

// public class GetCourseDraftErrorsHandler : IRequestHandler<GetCourseDraftErrorsQuery, Result<List<ReviewError>>>
// {
//     private readonly IUnitOfWork _unitOfWork;

//     public GetCourseDraftErrorsHandler(IUnitOfWork unitOfWork)
//     {
//         _unitOfWork = unitOfWork;
//     }

//     public async Task<Result<List<ReviewError>>> Handle(GetCourseDraftErrorsQuery request, CancellationToken cancellationToken)
//     {
//         var draft = await _unitOfWork.Repository<CourseDraft>()
//             .GetByIdAsync(request.CourseDraftId);

//         if (draft == null) return Result<List<ReviewError>>.Failure("Course draft not found.");

//         var review = await _unitOfWork.Repository<CourseReview>()
//             .FirstOrDefaultAsync(r => r.CourseDraftId == request.CourseDraftId,
//                                  orderBy: q => q.OrderByDescending(r => r.CreatedAt));

//         if (review == null) return Result<List<ReviewError>>.Failure("Course review not found.");

//         var reviewErrors = await _unitOfWork.Repository<ReviewError>()
//             .GetAllAsync(e => e.CourseReviewId == review.Id);

//         if (reviewErrors.Count == 0) return Result<List<ReviewError>>.Failure("No review errors found for this course draft.");

//         return Result<List<ReviewError>>.Success(reviewErrors);
//     }
// }
