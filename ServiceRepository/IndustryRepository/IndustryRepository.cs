using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GeniBag_API.Infra;
using GeniBag_API.Models;
using GeniBag_API.ServiceRepository.MenuRepository;
using System.Data;

namespace GeniBag_API.ServiceRepository.IndustryRepository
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

        public async Task<PagedResult<Industry>> GetAllIndustry (
            int start, int length, string sortColumn, string sortColumnDir, string searchValue)
        {
            try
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

                return await Task.FromResult(pagedResult);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        public async Task<PagedResult<Industry>> GetAllSubIndustry(
           int start, int length, string sortColumn, string sortColumnDir, string searchValue , long ParentId)
        {
            try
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

                return await Task.FromResult(pagedResult);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateIndustrySubIndustry(Industry model)
        {
            try
            {


                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", model.Id),
                    new SqlParameter("Parent_Id", model.Parent_Id),
                    new SqlParameter("Name", (object?)model.Name?? DBNull.Value),                   
                    new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId),
                    new SqlParameter("Action", model.Id == 0 ? "INSERT" : "UPDATE")
                };

              var result = _repositoryBase.ExecuteStoredProcedurenew("SP_Industry_Sub_Industry_Save", parameters,true);

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public async Task<Industry?> GetIndustrySubIndustryById(long id , long ParentId)
        {
            try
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

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }

        }

        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByIndustrySubIndustryId(long id , string Flag)
        {
            try
            {

                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", id),
                    new SqlParameter("Flag", Flag),
                    new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId)
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew("SP_Industry_SubIndustry_Delete", parameters,true);

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
    }

}
