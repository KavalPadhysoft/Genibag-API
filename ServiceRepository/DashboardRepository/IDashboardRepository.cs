using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using Microsoft.AspNetCore.Mvc;
using GenieBagSolution.Infra;

namespace GenieBagSolution.ServiceRepository.DashboardRepository
{
    public interface IDashboardRepository
    {
        Task<PagedResult<JobOpenings>> GetDashboardDataForJobOpenings(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue);

        
    }
}
