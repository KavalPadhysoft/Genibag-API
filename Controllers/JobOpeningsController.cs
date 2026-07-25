using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.ClientCompaniesRepository;
using GenieBagSolution.ServiceRepository.JobOpeningsRepository;
using GenieBagSolution.ServiceRepository.MenuRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Text.RegularExpressions;


namespace GenieBagSolution.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class JobOpeningsController : ControllerBase
    {
        private readonly IJobOpeningsRepository _jobOpeningsRepository;
        private readonly CommonViewModel CommonViewModel = new();
        private readonly ValidationService _validation;

        public JobOpeningsController(IJobOpeningsRepository jobOpeningsRepository, ValidationService validation)
        {
            _jobOpeningsRepository = jobOpeningsRepository;
            _validation = validation;
        }

        [HttpGet("[Action]")]
        public async Task<IActionResult> GetAllpage(
            int start = 0, int length = 10,
            string sortColumn = "", string sortColumnDir = "asc",
            string searchValue = "")
        {
            try
            {
                var data = await _jobOpeningsRepository.GetAllJobOpenings(
                    start, length, sortColumn, sortColumnDir, searchValue);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = data;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;
            }

            return Ok(CommonViewModel);
        }

        [HttpPost("[Action]")]
        [RequestFormLimits(MultipartBodyLengthLimit = 10 * 1024 * 1024)]
        [RequestSizeLimit(10 * 1024 * 1024)]
        public async Task<IActionResult> Add([FromForm] JobOpenings jobOpening)
        {
            try
            {
                NormalizeJobOpening(jobOpening);

                var fileValidation = await BindJobDescriptionFile(jobOpening);
                if (!fileValidation.IsSuccess) { return Ok(fileValidation); }

                var Client_Company = _validation.ValidateDropdown_Long(jobOpening.ClientCompany_Id, "Client Company"); 
                if (!Client_Company.IsSuccess) { return Ok(Client_Company); }
                var Job_Title = _validation.ValidateRequired(jobOpening.Job_Title, "Job Title"); 
                if (!Job_Title.IsSuccess) { return Ok(Job_Title); }
                var Department = _validation.ValidateRequired(jobOpening.Department ?? "", "Department");
                if (!Department.IsSuccess) { return Ok(Department); }

                var No_Of_Vacancies = _validation.ValidateRequired_Numeric(jobOpening.No_Of_Vacancies, "No Of Vacancies");
                if (!No_Of_Vacancies.IsSuccess) { return Ok(No_Of_Vacancies); }
                if ((jobOpening.Full_fill_no ?? 0) < 0 || (jobOpening.Full_fill_no ?? 0) > jobOpening.No_Of_Vacancies)
                {
                    return Ok(Error("Fulfilled vacancies cannot exceed number of vacancies."));
                }
                if ((jobOpening.Experience_Min ?? 0) <= 0 || (jobOpening.Experience_Max ?? 0) <= 0 || jobOpening.Experience_Max < jobOpening.Experience_Min)
                {
                    return Ok(Error("Please enter a valid experience range."));
                }
                if ((jobOpening.Salary_Min_LPA ?? 0) <= 0 || (jobOpening.Salary_Max_LPA ?? 0) <= 0 || jobOpening.Salary_Max_LPA < jobOpening.Salary_Min_LPA)
                {
                    return Ok(Error("Please enter a valid salary range."));
                }
                if (string.IsNullOrWhiteSpace(jobOpening.Qualification)) { return Ok(Error("Please Enter Qualification")); }
                if ((jobOpening.Required_Skills_Id ?? 0) <= 0) { return Ok(Error("Please Select Key Skill")); }
                if (string.IsNullOrWhiteSpace(jobOpening.Required_Sub_Skills_Id)) { return Ok(Error("Please Select Sub Skills")); }
                if (!jobOpening.Opening_Date.HasValue) { return Ok(Error("Please Enter Opening Date")); }
                if (!jobOpening.Closing_Date.HasValue || jobOpening.Closing_Date.Value.Date < jobOpening.Opening_Date.Value.Date)
                {
                    return Ok(Error("Closing date must be on or after opening date."));
                }
                if (string.IsNullOrWhiteSpace(jobOpening.Status)) { return Ok(Error("Please Select Status")); }

                var (IsSuccess, Message, Id, Extra) = await _jobOpeningsRepository.AddOrUpdateJobOpening  (jobOpening);
                CommonViewModel.IsSuccess = IsSuccess;
                CommonViewModel.IsConfirm = true;
                CommonViewModel.StatusCode = IsSuccess ? ResponseStatusCode.Success : ResponseStatusCode.Error;
                CommonViewModel.Message = Message;
                CommonViewModel.Data = Id;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;
            }

            return Ok(CommonViewModel);


        }

        [HttpGet("[Action]")]
        public async Task<IActionResult> DownloadFile(long id)
        {
            var data = await _jobOpeningsRepository.GetJobDescriptionFile(id);
            if (data?.Job_Description_File == null || data.Job_Description_File.Length == 0)
            {
                return NotFound();
            }

            return File(
                data.Job_Description_File,
                string.IsNullOrWhiteSpace(data.Job_Description_Content_Type) ? "application/octet-stream" : data.Job_Description_Content_Type,
                string.IsNullOrWhiteSpace(data.Job_Description_File_Name) ? "job-description" : data.Job_Description_File_Name);
        }

        private static void NormalizeJobOpening(JobOpenings jobOpening)
        {
            jobOpening.Job_Title = (jobOpening.Job_Title ?? string.Empty).Trim();
            jobOpening.Department = (jobOpening.Department ?? string.Empty).Trim();
            jobOpening.Job_Location = (jobOpening.Job_Location ?? string.Empty).Trim();
            jobOpening.Work_Mode = (jobOpening.Work_Mode ?? string.Empty).Trim();
            jobOpening.Employment_Type = (jobOpening.Employment_Type ?? string.Empty).Trim();
            jobOpening.Qualification = (jobOpening.Qualification ?? string.Empty).Trim();
            jobOpening.Required_Sub_Skills_Id = (jobOpening.Required_Sub_Skills_Id ?? string.Empty).Trim();
            jobOpening.Job_Description = (jobOpening.Job_Description ?? string.Empty).Trim();
            jobOpening.Priority = (jobOpening.Priority ?? string.Empty).Trim();
            jobOpening.Status = (jobOpening.Status ?? string.Empty).Trim();
            jobOpening.Remarks = (jobOpening.Remarks ?? string.Empty).Trim();
            jobOpening.Full_fill_no ??= 0;
        }

        private static CommonViewModel Error(string message) => new()
        {
            IsSuccess = false,
            StatusCode = ResponseStatusCode.Error,
            Message = message
        };

        private static async Task<CommonViewModel> BindJobDescriptionFile(JobOpenings jobOpening)
        {
            var file = jobOpening.JobDescriptionFile;
            if (file == null || file.Length == 0)
            {
                return new CommonViewModel { IsSuccess = true };
            }

            if (file.Length > 10 * 1024 * 1024)
            {
                return Error("File size cannot exceed 10 MB.");
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            var allowedExtensions = new HashSet<string> { ".pdf", ".doc", ".docx" };
            var allowedContentTypes = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "application/octet-stream"
            };

            if (!allowedExtensions.Contains(extension) || (!string.IsNullOrWhiteSpace(file.ContentType) && !allowedContentTypes.Contains(file.ContentType)))
            {
                return Error("Only PDF, DOC, and DOCX files are allowed.");
            }

            using var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);
            jobOpening.Job_Description_File = memoryStream.ToArray();
            jobOpening.Job_Description_Content_Type = file.ContentType;
            jobOpening.Job_Description_File_Name = Path.GetFileName(file.FileName);
            return new CommonViewModel { IsSuccess = true };
        }

        [HttpGet("[Action]")]
        public async Task<IActionResult> GetById(long id)
        {
            try
            {
                var data = await _jobOpeningsRepository.GetJobOpeningById(id);

                if (data != null)
                {
                    CommonViewModel.IsSuccess = true;
                    CommonViewModel.StatusCode = ResponseStatusCode.Success;
                    CommonViewModel.Data = data;
                }
                else
                {
                    CommonViewModel.IsSuccess = false;
                    CommonViewModel.StatusCode = ResponseStatusCode.NotFound;
                    CommonViewModel.Message = ResponseStatusMessage.NotFound;
                }
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;
            }

            return Ok(CommonViewModel);
        }

        [HttpDelete("[Action]")]
        public async Task<IActionResult> Delete(long id)
        {
            try
            {
                var (IsSuccess, Message, Id, Extra) = await _jobOpeningsRepository.DeleteJobOpeningById(id);
                CommonViewModel.IsSuccess = IsSuccess;
                CommonViewModel.IsConfirm = true;
                CommonViewModel.StatusCode = IsSuccess ? ResponseStatusCode.Success : ResponseStatusCode.Error;
                CommonViewModel.Message = Message;
                CommonViewModel.Data = Id;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;
            }

            return Ok(CommonViewModel);
        }
    }

}

