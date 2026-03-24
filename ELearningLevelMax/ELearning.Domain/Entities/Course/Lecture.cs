

using ELearning.Domain.Entities;

public class Lecture : CurriculumItem
{
    public long? AssetId { get; set; }
    public bool IsPreview { get; set; } = false;
    public bool IsDownloadable { get; set; } = false;
    public Asset? Asset { get; set; }
    public long Duration { get; set; }

    public List<Asset> Resources { get; set; } = new List<Asset>();
}