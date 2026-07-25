using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.MenuRepository;
using System.Data;

namespace GenieBagSolution.ServiceRepository.KeySkillsRepository
{
    public class KeySkillsRepository : IKeySkillsRepository
    {
        private readonly DataContext _context;
        private readonly IRepositoryBase<KeySkills> _repositoryBase;

        public KeySkillsRepository(DataContext context, IRepositoryBase<KeySkills> repositoryBase)
        {
            _context = context;
            _repositoryBase = repositoryBase;
        }

        public Task<PagedResult<KeySkills>> GetAllKeySkills (
            int start, int length, string sortColumn, string sortColumnDir, string searchValue)
        {
            SqlParameter[] parameters = null;

            var pagedResult = _repositoryBase.ExecuteWithPagination(
                "SP_KeySkills_SubKeySkills_Get",
                parameters,
                start,
                length,
                sortColumn,
                sortColumnDir,
                searchValue
            );

            return Task.FromResult(pagedResult);
        }
        public Task<PagedResult<KeySkills>> GetAllSubKeySkills(
           int start, int length, string sortColumn, string sortColumnDir, string searchValue , long ParentId)
        {
            var parameters = new[]
            {
                new SqlParameter("@Id", 0),
                new SqlParameter("@Parent_Id", ParentId)
            };

            var pagedResult = _repositoryBase.ExecuteWithPagination(
                "SP_KeySkills_SubKeySkills_Get",
                parameters,
                start,
                length,
                sortColumn,
                sortColumnDir,
                searchValue
            );

            return Task.FromResult(pagedResult);
        }
        public Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateKeySkills(KeySkills model)
        {
            List<SqlParameter> parameters = new()
            {
                new SqlParameter("Id", model.Id),
                new SqlParameter("Parent_Id", model.Parent_Id),
                new SqlParameter("Skill", (object?)model.Skill?? DBNull.Value),
                new SqlParameter("IsActive", model.IsActive),
                new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId),
                new SqlParameter("Action", model.Id == 0 ? "INSERT" : "UPDATE")
            };

            var result = _repositoryBase.ExecuteStoredProcedurenew("SP_KeySkills_SubKeySkills_Save", parameters,true);

            return Task.FromResult(result);
        }

        public Task<KeySkills?> GetKeySkillsById(long id , long ParentId)
        {
            var parameters = new[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@Parent_Id", ParentId)
            };

            var result = _repositoryBase.ExecuteSingle(
                "SP_KeySkills_SubKeySkills_Get",
                parameters
            );

            return Task.FromResult(result);

        }

        public Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByKeySkillsId(long id , string Flag)
        {
            List<SqlParameter> parameters = new()
            {
                new SqlParameter("Id", id),
                new SqlParameter("Flag", Flag),
                new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId)
            };

            var result = _repositoryBase.ExecuteStoredProcedurenew("SP_KeySkills_SubKeySkills_Delete", parameters,true);

            return Task.FromResult(result);
        }
    }

}
