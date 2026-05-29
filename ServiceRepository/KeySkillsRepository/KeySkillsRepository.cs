using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GeniBag_API.Infra;
using GeniBag_API.Models;
using GeniBag_API.ServiceRepository.MenuRepository;
using System.Data;

namespace GeniBag_API.ServiceRepository.KeySkillsRepository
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

        public async Task<PagedResult<KeySkills>> GetAllKeySkills (
            int start, int length, string sortColumn, string sortColumnDir, string searchValue)
        {
            try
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

                return await Task.FromResult(pagedResult);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        public async Task<PagedResult<KeySkills>> GetAllSubKeySkills(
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
                    "SP_KeySkills_SubKeySkills_Get",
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
        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateKeySkills(KeySkills model)
        {
            try
            {


                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", model.Id),
                    new SqlParameter("Parent_Id", model.Parent_Id),
                    new SqlParameter("Skill", (object?)model.Skill?? DBNull.Value),                   
                    new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId),
                    new SqlParameter("Action", model.Id == 0 ? "INSERT" : "UPDATE")
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew("SP_KeySkills_SubKeySkills_Save", parameters,true);

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public async Task<KeySkills?> GetKeySkillsById(long id , long ParentId)
        {
            try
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

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }

        }

        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteByKeySkillsId(long id , string Flag)
        {
            try
            {

                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", id),
                    new SqlParameter("Flag", Flag),
                    new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId)
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew("SP_KeySkills_SubKeySkills_Delete", parameters,true);

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
    }

}
