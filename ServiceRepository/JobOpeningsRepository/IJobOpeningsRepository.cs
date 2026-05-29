using GeniBag_API.Infra;
using GeniBag_API.Models;
using Microsoft.AspNetCore.Mvc;
using GeniBag_API.Infra;

namespace GeniBag_API.ServiceRepository.JobOpeningsRepository
{
    public interface IJobOpeningsRepository
    {
        Task<PagedResult<JobOpenings>> GetAllJobOpenings(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateJobOpening(JobOpenings jobOpening);

        Task<JobOpenings?> GetJobOpeningById(long id);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteJobOpeningById(long id);
    }
}
