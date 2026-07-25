using Microsoft.AspNetCore.Mvc;
using GenieBagSolution.Models;
using GenieBagSolution.Infra;

namespace GenieBagSolution.ServiceRepository.LovRepository
{
    public interface ILovRepository
    {

        Task<List<LovMaster>> GetLov(string lovColumn, string lovCode, string flag);
        Task<PagedResult<LovMaster>> GetLovPaged(string lovColumn, string lovCode, string flag, int start, int length, string sortColumn, string sortColumnDir, string searchValue);
        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> SaveLovMaster(LovMaster model);
        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> SaveLovDetail(LovMaster model);
        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteLovDetail(string lovColumn, string? lovCode);
        Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteLovMaster(string lovColumne);

    }
}
