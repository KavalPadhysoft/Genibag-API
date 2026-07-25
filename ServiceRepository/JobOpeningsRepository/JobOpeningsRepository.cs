using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.JobOpeningsRepository;
using System.Data;

namespace GenieBagSolution.ServiceRepository.JobOpeningsRepository
{
    public class JobOpeningsRepository : IJobOpeningsRepository
    {
        private readonly DataContext _context;
        private readonly IRepositoryBase<JobOpenings> _repositoryBase;

        public JobOpeningsRepository(DataContext context, IRepositoryBase<JobOpenings> repositoryBase)
        {
            _context = context;
            _repositoryBase = repositoryBase;
        }

        public async Task<PagedResult<JobOpenings>> GetAllJobOpenings(
            int start, int length, string sortColumn, string sortColumnDir, string searchValue)
        {
            try
            {
                SqlParameter[] parameters = null;

                var pagedResult = _repositoryBase.ExecuteWithPagination(
                    "SP_JobOpenings_Get",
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

        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> AddOrUpdateJobOpening(JobOpenings jobOpening)
        {
            try
            {


                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", jobOpening.Id),

                    new SqlParameter("ClientCompany_Id",
                        jobOpening.ClientCompany_Id),

                    new SqlParameter("Job_Title",
                        (object?)jobOpening.Job_Title ?? DBNull.Value),

                    new SqlParameter("Department",
                        (object?)jobOpening.Department ?? DBNull.Value),

                    new SqlParameter("No_Of_Vacancies",
                        jobOpening.No_Of_Vacancies),

                    new SqlParameter("Full_fill_no",
                        (object?)jobOpening.Full_fill_no ?? DBNull.Value),

                    new SqlParameter("Job_Location",
                        (object?)jobOpening.Job_Location ?? DBNull.Value),

                    new SqlParameter("Work_Mode",
                        (object?)jobOpening.Work_Mode ?? DBNull.Value),

                    new SqlParameter("Employment_Type",
                        (object?)jobOpening.Employment_Type ?? DBNull.Value),

                    new SqlParameter("Experience_Min",
                        (object?)jobOpening.Experience_Min ?? DBNull.Value),

                    new SqlParameter("Experience_Max",
                        (object?)jobOpening.Experience_Max ?? DBNull.Value),

                    new SqlParameter("Salary_Min_LPA",
                        (object?)jobOpening.Salary_Min_LPA ?? DBNull.Value),

                    new SqlParameter("Salary_Max_LPA",
                        (object?)jobOpening.Salary_Max_LPA ?? DBNull.Value),

                    new SqlParameter("Qualification",
                        (object?)jobOpening.Qualification ?? DBNull.Value),

                    new SqlParameter("Required_Skills_Id",
                        (object?)jobOpening.Required_Skills_Id ?? DBNull.Value),

                    new SqlParameter("Required_Sub_Skills_Id",
                        (object?)jobOpening.Required_Sub_Skills_Id ?? DBNull.Value),

                    new SqlParameter("Job_Description",
                        (object?)jobOpening.Job_Description ?? DBNull.Value),

                    new SqlParameter("Job_Description_File", SqlDbType.VarBinary, -1)
                    {
                        Value = (object?)jobOpening.Job_Description_File ?? DBNull.Value
                    },

                    new SqlParameter("Job_Description_Content_Type",
                        (object?)jobOpening.Job_Description_Content_Type ?? DBNull.Value),

                    new SqlParameter("Job_Description_File_Name",
                        (object?)jobOpening.Job_Description_File_Name ?? DBNull.Value),

                    new SqlParameter("Remove_Job_Description_File",
                        jobOpening.RemoveJobDescriptionFile),

                    new SqlParameter("Opening_Date",
                        (object?)jobOpening.Opening_Date ?? DBNull.Value),

                    new SqlParameter("Closing_Date",
                        (object?)jobOpening.Closing_Date ?? DBNull.Value),

                    new SqlParameter("Priority",
                        (object?)jobOpening.Priority ?? DBNull.Value),

                    new SqlParameter("Status",
                        (object?)jobOpening.Status ?? DBNull.Value),

                    new SqlParameter("Remarks",
                        (object?)jobOpening.Remarks ?? DBNull.Value),

                    new SqlParameter("Is_Active",
                        (object?)jobOpening.Is_Active ?? true),

                    new SqlParameter("Operated_By",
                        AppHttpContextAccessor.JwtUserId),

                    new SqlParameter("Action",
                        jobOpening.Id == 0 ? "INSERT" : "UPDATE")
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew(
                    "SP_JobOpenings_Save",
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

        public async Task<JobOpenings?> GetJobOpeningById(long id)
        {
            try
            {
                var parameters = new[]
                {
         new SqlParameter("@Id", id)
     };

                var result = _repositoryBase.ExecuteSingle(
                    "SP_JobOpenings_Get",
                    parameters
                );

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }

        }

        public async Task<JobOpenings?> GetJobDescriptionFile(long id)
        {
            try
            {
                var parameters = new[]
                {
                    new SqlParameter("@Id", id)
                };

                var result = _repositoryBase.ExecuteSingle(
                    "SP_JobOpenings_File_Get",
                    parameters
                );

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }

        }

        public async Task<(bool IsSuccess, string Message, long Id, List<string> Extra)> DeleteJobOpeningById(long id)
        {
            try
            {

                List<SqlParameter> parameters = new()
                {
                    new SqlParameter("Id", id),
                    new SqlParameter("Operated_By", AppHttpContextAccessor.JwtUserId)
                };

                var result = _repositoryBase.ExecuteStoredProcedurenew("SP_JobOpenings_Delete", parameters,true);

                return await Task.FromResult(result);
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
    }

}
