using GenieBagSolution.Models;

namespace GenieBagSolution.ServiceRepository.RecruitmentRepository;

public interface IRecruitmentRepository
{
    Task<RecruitmentPagedResponse<T>> List<T>(string procedure, IDictionary<string, object?> filters, int pageNumber, int pageSize);
    Task<T?> Single<T>(string procedure, IDictionary<string, object?> parameters);
    Task<long> Save(string procedure, object model, long userId);
    Task Deactivate(string procedure, long id, long userId);
    Task<List<RecruitmentOption>> Dropdown(string procedure, IDictionary<string, object?> parameters);
    Task SaveCandidateFile(long candidateId, string fileType, byte[] content, string fileName, string contentType, long userId);
    Task<CandidateFile?> GetCandidateFile(long candidateId, string fileType);
}
