using GeniBag_API.Infra;
using GeniBag_API.Models;
using Microsoft.AspNetCore.Mvc;
using GeniBag_API.Infra;

namespace GeniBag_API.ServiceRepository.KeySkillsRepository
{
    public interface IKeySkillsRepository
    {
        Task<PagedResult<KeySkills>> GetAllKeySkills(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue);

        Task<PagedResult<KeySkills>> GetAllSubKeySkills(
           int start, int length, string sortColumn, string sortColumnDir, string searchValue , long ParentId);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateKeySkills(KeySkills model);

        Task<KeySkills?> GetKeySkillsById(long id , long ParentId);

        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByKeySkillsId(long id , string Flag);
    }
}
