using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using Microsoft.AspNetCore.Mvc;
using GenieBagSolution.Infra;

namespace GenieBagSolution.ServiceRepository.JobOpeningsRepository
{
    public interface IJobOpeningsRepository
    {
        Task<PagedResult<JobOpenings>> GetAllJobOpenings(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateJobOpening(JobOpenings jobOpening);

        Task<JobOpenings?> GetJobOpeningById(long id);
        Task<JobOpenings?> GetJobDescriptionFile(long id);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteJobOpeningById(long id);
    }
}
