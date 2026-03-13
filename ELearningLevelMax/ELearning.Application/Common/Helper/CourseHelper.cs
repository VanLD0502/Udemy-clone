

using System.Text.Json;
using ELearning.Application.DTOs;
using ELearning.Application.DTOs.Curriculum;
using ELearning.Domain.Entities;

namespace ELearning.Application.Common.Helper
{
    public static class CourseHelper
    {
        public static CourseDto GetCourseDtoFromDraft(CourseDraft draft)
        {
            if (string.IsNullOrEmpty(draft.ContentJson))
                return new CourseDto();

            return JsonSerializer.Deserialize<CourseDto>(draft.ContentJson) ?? new CourseDto();
        }
    }
}