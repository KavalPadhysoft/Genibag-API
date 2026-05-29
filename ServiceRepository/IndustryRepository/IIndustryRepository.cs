using GeniBag_API.Infra;
using GeniBag_API.Models;
using Microsoft.AspNetCore.Mvc;
using GeniBag_API.Infra;

namespace GeniBag_API.ServiceRepository.IndustryRepository
{
    public interface IIndustryRepository
    {
        Task<PagedResult<Industry>> GetAllIndustry(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue);

        Task<PagedResult<Industry>> GetAllSubIndustry(
           int start, int length, string sortColumn, string sortColumnDir, string searchValue , long ParentId);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateIndustrySubIndustry(Industry model);

        Task<Industry?> GetIndustrySubIndustryById(long id , long ParentId);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByIndustrySubIndustryId(long id , string Flag);
    }
}
