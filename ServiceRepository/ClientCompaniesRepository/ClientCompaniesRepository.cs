using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.MenuRepository;
using System.Data;

namespace GenieBagSolution.ServiceRepository.ClientCompaniesRepository
{
    public class ClientCompaniesRepository : IClientCompaniesRepository
    {
        private readonly DataContext _context;
        private readonly IRepositoryBase<ClientCompanies> _repositoryBase;

        public ClientCompaniesRepository(DataContext context, IRepositoryBase<ClientCompanies> repositoryBase)
        {
            _context = context;
            _repositoryBase = repositoryBase;
        }

        public async Task<PagedResult<ClientCompanies>> GetAllClientCompanies(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue , long? industryId = null, long? subIndustryId = null)
        {
            try
            {
                SqlParameter[] parameters = null;

                var pagedResult = _repositoryBase.ExecuteWithPaginationAndFilters(
                    "SP_ClientCompanies_Get",
                    parameters,
                    start,
                    length,
                    sortColumn,
                    sortColumnDir,
                    searchValue,
                    industryId,
                    subIndustryId
                );

                return await Task.FromResult(pagedResult);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateClientCompany(ClientCompanies clientCompany)
        {
            try
            {


                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", clientCompany.Id),

                    new SqlParameter("Company_Name",
                        (object?)clientCompany.Company_Name ?? DBNull.Value),

                    new SqlParameter("Contact_Person",
                        (object?)clientCompany.Contact_Person ?? DBNull.Value),

                    new SqlParameter("Designation",
                        (object?)clientCompany.Designation ?? DBNull.Value),

                    new SqlParameter("Industry_Id",
                        (object?)clientCompany.Industry_Id ?? DBNull.Value),

                    new SqlParameter("SubIndustry_Id",
                        (object?)clientCompany.SubIndustry_Id ?? DBNull.Value),

                    new SqlParameter("Mobile_No",
                        (object?)clientCompany.Mobile_No ?? DBNull.Value),

                    new SqlParameter("Alternate_Mobile_No",
                        (object?)clientCompany.Alternate_Mobile_No ?? DBNull.Value),

                    new SqlParameter("Email",
                        (object?)clientCompany.Email ?? DBNull.Value),

                    new SqlParameter("Website",
                        (object?)clientCompany.Website ?? DBNull.Value),

                    new SqlParameter("Address",
                        (object?)clientCompany.Address ?? DBNull.Value),

                    new SqlParameter("City", SqlDbType.BigInt)
                    {
                        Value = (object?)clientCompany.City ?? DBNull.Value
                    },

                    new SqlParameter("State_Id", SqlDbType.BigInt)
                    {
                        Value = (object?)clientCompany.State_Id ?? DBNull.Value
                    },

                    new SqlParameter("Country", SqlDbType.BigInt)
                    {
                        Value = (object?)clientCompany.Country ?? DBNull.Value
                    },

                    new SqlParameter("GST_No",
                        (object?)clientCompany.GST_No ?? DBNull.Value),

                    new SqlParameter("Remarks",
                        (object?)clientCompany.Remarks ?? DBNull.Value),

                    new SqlParameter("IsActive",
                        (object?)clientCompany.IsActive ?? true),

                    new SqlParameter("Operated_By",
                        AppHttpContextAccessor.JwtUserId),

                    new SqlParameter("Action",
                        clientCompany.Id == 0 ? "INSERT" : "UPDATE")
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew(
                    "SP_ClientCompanies_Save",
                    parameters,
                    true
                );
                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public async Task<ClientCompanies?> GetClientCompanyById(long id)
        {
            try
            {
                var parameters = new[]
                {
         new SqlParameter("@Id", id)
     };

                var result = _repositoryBase.ExecuteSingle(
                    "SP_ClientCompanies_Get",
                    parameters
                );

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }

        }

        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByClientCompanyId(long id)
        {
            try
            {

                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", id),
                    new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId)
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew("SP_ClientCompanies_Delete", parameters,true);

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
    }

}
