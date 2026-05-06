using System.Text.Json.Serialization;





namespace ELearning.Application.Features.Courses.DTOs
{
    public class CourseIntendedLearnersRequest
    {
        public List<string> WhatYouWillLearn { get; set; } = new();
        public List<string> Requirements { get; set; } = new();
        public List<string> WhoIsCourseFor { get; set; } = new();
    }
}











