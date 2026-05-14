// using ELearning.Application.Common;
// using ELearning.Application.IRepositories;
// using ELearning.Domain.Entities;
// using ELearning.Domain.Enums;
// using MediatR;

// namespace ELearning.Application.Features.Courses.Commands.SaveErrorsCourseDraft;

// public class SaveReviewErrorsRequest
// {
//     public Guid ReviewId { get; set; }

//     public List<ReviewErrorDto> Errors { get; set; } = new();
// }

// public class ReviewErrorDto
// {
//     public ReviewField Field { get; set; }

//     public string Message { get; set; } = null!;
// }

// public record SaveErrorsCourseDraftCommand(SaveReviewErrorsRequest dto) : IRequest<Result<string>>;

// public class SaveErrorsCourseDraftHandler : IRequestHandler<SaveErrorsCourseDraftCommand, Result<string>>
// {
//     private readonly IUnitOfWork _unitOfWork;
//     public SaveErrorsCourseDraftHandler(IUnitOfWork unitOfWork)
//     {
//         _unitOfWork = unitOfWork;
//     }
//     public async Task<Result<string>> Handle(SaveErrorsCourseDraftCommand request, CancellationToken cancellationToken)
//     {
//         var review = await _unitOfWork.Repository<CourseReview>()
//         .FirstOrDefaultAsync(r => r.Id == request.dto.ReviewId, includes: r => r.Errors);

//         if (review == null)
//         {
//             return Result<string>.Failure("Review not found");
//         }

//         // Map current issues theo Field
//         var existingIssues = review.Errors.ToDictionary(i => i.Field);

//         //Duyệt qua từng error trong request, nếu đã tồn tại thì update message, nếu chưa có thì add mới
//         foreach (var error in request.dto.Errors)
//         {
//             if (existingIssues.TryGetValue(error.Field, out var existing))
//             {
//                 existing.Message = error.Message;
//             }
//             else
//             {
//                 review.Errors.Add(new ReviewError
//                 {
//                     Id = Guid.NewGuid(),
//                     Field = error.Field,
//                     Message = error.Message
//                 });
//             }
//         }

//         // ❗ OPTIONAL: remove issue không còn trong request
//         var requestFields = request.dto.Errors.Select(i => i.Field).ToHashSet();

//         var toRemove = review.Errors
//             .Where(i => !requestFields.Contains(i.Field))
//             .ToList();

//         _unitOfWork.Repository<ReviewError>().RemoveRange(toRemove);

//         await _unitOfWork.SaveChangesAsync();

//         return Result<string>.Success("Errors saved successfully");
//         throw new NotImplementedException();
//     }
// }



