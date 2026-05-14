

using System.ComponentModel.DataAnnotations.Schema;
using ELearning.Domain.Entities;

public class Lecture : CurriculumItem
{
    public bool IsPreview { get; set; } = false;
    public bool IsDownloadable { get; set; } = false;
    public long Duration { get; set; }

    public List<Asset> Assets { get; set; } = new List<Asset>();
}

