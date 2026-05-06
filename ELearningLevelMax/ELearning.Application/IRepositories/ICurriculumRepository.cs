
namespace ELearning.Application.IRepositories;

public interface ICurriculumRepository
{
    public Task<HashSet<string>> GetValidContentKeysAsync(long courseId);
}
