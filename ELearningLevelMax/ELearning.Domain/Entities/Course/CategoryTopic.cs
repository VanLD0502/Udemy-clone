using System;

namespace ELearning.Domain.Entities;

public class CategoryTopic
{
    public int CategoryId { get; set; }
    public long TopicId { get; set; }

    public virtual Category Category { get; set; } = null!;
    public virtual Topic Topic { get; set; } = null!;
}

