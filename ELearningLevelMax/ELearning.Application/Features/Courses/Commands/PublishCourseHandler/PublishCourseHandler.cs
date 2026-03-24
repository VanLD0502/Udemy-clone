// using ELearning.Application.IRepositories;
// using System.Text.Json;
// using ELearning.Application.DTOs;
// using MediatR;
// using Mapster;
// using ELearning.Domain.Entities;

// public record CourseApprovedEvent(Guid CourseDraftId) : INotification;


// namespace ELearning.Application.Features.Courses.PublishCourseHandler
// {
//     public class PublishCourseHandler : INotificationHandler<CourseApprovedEvent>
//     {
//         private readonly IUnitOfWork _unitOfWork;

//         private static readonly JsonSerializerOptions _jsonOptions = new()
//         {
//             PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
//             WriteIndented = false
//         };

//         public PublishCourseHandler(IUnitOfWork unitOfWork)
//         {
//             _unitOfWork = unitOfWork;
//         }

//         public async Task Handle(CourseApprovedEvent notification, CancellationToken cancellationToken)
//         {
//             var course = await _unitOfWork.Repository<CourseDraft>().FirstOrDefaultAsync(cd => cd.Id == notification.CourseDraftId);
//             if (draft.ContentJson == "") return;
//             var courseDto = JsonSerializer.Deserialize<CourseDto>(draft.ContentJson, _jsonOptions);

//             if (courseDto == null) return;

//             var basicInfo = courseDto.BasicInfo;
//             var curriculum = courseDto.Curriculum;
//             var pricing = courseDto.Pricing;

//             if (basicInfo == null || curriculum == null || pricing == null) return;

//             var course = basicInfo.Adapt<Course>();
//             // course.Sections = curriculum.Adapt<List<CourseSection>>();
//             course = pricing.Adapt(course);
//             _unitOfWork.Repository<Course>().Add(course);
//             await _unitOfWork.SaveChangesAsync(cancellationToken);
//         }
//     }
// }
