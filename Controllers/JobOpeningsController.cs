using GeniBag_API.Infra;
using GeniBag_API.Models;
using GeniBag_API.ServiceRepository.ClientCompaniesRepository;
using GeniBag_API.ServiceRepository.JobOpeningsRepository;
using GeniBag_API.ServiceRepository.MenuRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;


namespace GeniBag_API.Controllers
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
        public async Task<IActionResult> Add(JobOpenings jobOpening)
        {
            try
            {
                var Client_Company = _validation.ValidateDropdown_Long(jobOpening.ClientCompany_Id, "Client Company"); 
                if (!Client_Company.IsSuccess) { return Ok(Client_Company); }
                var Job_Title = _validation.ValidateRequired(jobOpening.Job_Title, "Job Title"); 
                if (!Job_Title.IsSuccess) { return Ok(Job_Title); }

                var No_Of_Vacancies = _validation.ValidateRequired_Numeric(jobOpening.No_Of_Vacancies, "No Of Vacancies");
                if (!No_Of_Vacancies.IsSuccess) { return Ok(No_Of_Vacancies); }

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

