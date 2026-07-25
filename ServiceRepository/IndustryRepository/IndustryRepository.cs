using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.MenuRepository;
using System.Data;

namespace GenieBagSolution.ServiceRepository.IndustryRepository
{
    public class IndustryRepository : IIndustryRepository
    {
        private readonly DataContext _context;
        private readonly IRepositoryBase<Industry> _repositoryBase;

        public IndustryRepository(DataContext context, IRepositoryBase<Industry> repositoryBase)
        {
            _context = context;
            _repositoryBase = repositoryBase;
        }

        public Task<PagedResult<Industry>> GetAllIndustry (
            int start, int length, string sortColumn, string sortColumnDir, string searchValue)
        {
            SqlParameter[] parameters = null;

            var pagedResult = _repositoryBase.ExecuteWithPagination(
                "SP_Industry_SubIndustry_Get",
                parameters,
                start,
                length,
                sortColumn,
                sortColumnDir,
                searchValue
            );

            return Task.FromResult(pagedResult);
        }
        public Task<PagedResult<Industry>> GetAllSubIndustry(
           int start, int length, string sortColumn, string sortColumnDir, string searchValue , long ParentId)
        {
            var parameters = new[]
            {
                new SqlParameter("@Id", 0),
                new SqlParameter("@Parent_Id", ParentId)
            };

            var pagedResult = _repositoryBase.ExecuteWithPagination(
                "SP_Industry_SubIndustry_Get",
                parameters,
                start,
                length,
                sortColumn,
                sortColumnDir,
                searchValue
            );

            return Task.FromResult(pagedResult);
        }
        public Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateIndustrySubIndustry(Industry model)
        {
            List<SqlParameter> parameters = new()
            {
                new SqlParameter("Id", model.Id),
                new SqlParameter("Parent_Id", model.Parent_Id),
                new SqlParameter("Name", (object?)model.Name?? DBNull.Value),
                new SqlParameter("IsActive", model.IsActive),
                new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId),
                new SqlParameter("Action", model.Id == 0 ? "INSERT" : "UPDATE")
            };

            var result = _repositoryBase.ExecuteStoredProcedurenew("SP_Industry_Sub_Industry_Save", parameters,true);

            return Task.FromResult(result);
        }

        public Task<Industry?> GetIndustrySubIndustryById(long id , long ParentId)
        {
            var parameters = new[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@Parent_Id", ParentId)
            };

            var result = _repositoryBase.ExecuteSingle(
                "SP_Industry_SubIndustry_Get",
                parameters
            );

            return Task.FromResult(result);

        }

        public Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByIndustrySubIndustryId(long id , string Flag)
        {
            List<SqlParameter> parameters = new()
            {
                new SqlParameter("Id", id),
                new SqlParameter("Flag", Flag),
                new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId)
            };

            var result = _repositoryBase.ExecuteStoredProcedurenew("SP_Industry_SubIndustry_Delete", parameters,true);

            return Task.FromResult(result);
        }
    }

}
