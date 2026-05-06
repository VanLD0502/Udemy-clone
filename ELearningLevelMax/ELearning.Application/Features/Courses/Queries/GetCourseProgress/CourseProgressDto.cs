namespace ELearning.Application.Features.Courses.Queries.GetCourseProgress;

public class CourseProgressDto
{
    public long CourseId { get; set; }
    public int TotalLectures { get; set; }
    public int CompletedLectures { get; set; }
    public double ProgressPercent { get; set; }       // 0 - 100
    public DateTime? CourseCompletedAt { get; set; }   // null if not completed
    public List<LectureProgressDto> Lectures { get; set; } = new();
}

public class LectureProgressDto
{
    public long LectureId { get; set; }
    public string LectureTitle { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public long WatchedDuration { get; set; }   // ms
    public long LastPosition { get; set; }      // ms
    public long LectureDuration { get; set; }   // ms
}

