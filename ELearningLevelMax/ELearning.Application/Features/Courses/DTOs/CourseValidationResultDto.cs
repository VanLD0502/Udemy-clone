


namespace ELearning.Application.Features.Courses.DTOs;

public class CourseValidationResultDto
{
    public bool IsEligible { get; set; }
    public List<ValidationSectionDto> Sections { get; set; } = new();
}

public class ValidationSectionDto
{
    public string SectionName { get; set; } = string.Empty;
    public string PagePath { get; set; } = string.Empty;
    public List<string> IncompleteItems { get; set; } = new();
}






