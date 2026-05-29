using GeniBag_API.Infra;
using GeniBag_API.Models;
using Microsoft.AspNetCore.Mvc;
using GeniBag_API.Infra;

namespace GeniBag_API.ServiceRepository.ClientCompaniesRepository
{
    public interface IClientCompaniesRepository
    {
        Task<PagedResult<ClientCompanies>> GetAllClientCompanies(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue, long? industryId = null, long? subIndustryId = null);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateClientCompany(ClientCompanies clientCompany);

        Task<ClientCompanies?> GetClientCompanyById(long id);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByClientCompanyId(long id);
    }
}
