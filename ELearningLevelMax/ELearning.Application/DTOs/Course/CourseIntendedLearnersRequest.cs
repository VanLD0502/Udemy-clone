using System.Text.Json.Serialization;

namespace ELearning.Application.DTOs.Course
{
    public class CourseIntendedLearnersRequest
    {
        public List<string> WhatYouWillLearn { get; set; } = new();
        public List<string> Requirements { get; set; } = new();
        public List<string> WhoIsCourseFor { get; set; } = new();
    }
}
