using GeniBag_API.Infra;
using GeniBag_API.Models;
using Microsoft.AspNetCore.Mvc;
using GeniBag_API.Infra;

namespace GeniBag_API.ServiceRepository.DashboardRepository
{
    public interface IDashboardRepository
    {
        Task<PagedResult<JobOpenings>> GetDashboardDataForJobOpenings(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue);

        
    }
}
