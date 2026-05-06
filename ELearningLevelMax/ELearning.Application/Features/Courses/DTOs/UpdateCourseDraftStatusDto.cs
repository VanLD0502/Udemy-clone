using ELearning.Application.Common;





namespace ELearning.Application.Features.Courses.DTOs
{
    public class UpdateCourseDraftStatusDto<T>
    {
        public bool IsComplete { get; set; }

        public T? Data { get; set; }

        public UpdateCourseDraftStatusDto(bool isComplete = false, T? data = default)
        {
            IsComplete = isComplete;
            Data = data;
        }
    }
}










