using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GenieBagSolution.Infra;
using GenieBagSolution.Models;

using System.Data;

namespace GenieBagSolution.ServiceRepository.DashboardRepository
{
    public class DashboardRepository : IDashboardRepository
    {
        private readonly DataContext _context;
        private readonly IRepositoryBase<JobOpenings> _repositoryBase;
       
        public DashboardRepository(DataContext context, IRepositoryBase<JobOpenings> repositoryBase)
        {
            _context = context;
            _repositoryBase = repositoryBase;
        }

        public async Task<PagedResult<JobOpenings>> GetDashboardDataForJobOpenings(
           int start, int length, string sortColumn, string sortColumnDir, string searchValue)
        {
            try
            {
                SqlParameter[] parameters = null;

                var pagedResult = _repositoryBase.ExecuteWithPagination(
                    "SP_JobOpenings_Dashboard",
                    parameters,
                    start,
                    length,
                    sortColumn,
                    sortColumnDir,
                    searchValue
                );

                return await Task.FromResult(pagedResult);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
       
    }

}
