using GeniBag_API.Infra;
using GeniBag_API.Models;
using GeniBag_API.ServiceRepository.ClientCompaniesRepository;
using GeniBag_API.ServiceRepository.MenuRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;


namespace GeniBag_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ClientCompaniesController : ControllerBase
    {
        private readonly IClientCompaniesRepository _clientCompaniesRepository;
        private readonly CommonViewModel CommonViewModel = new();
        private readonly ValidationService _validation;

        public ClientCompaniesController(IClientCompaniesRepository clientCompaniesRepository, ValidationService validation)
        {
            _clientCompaniesRepository = clientCompaniesRepository;
            _validation = validation;
        }

        [HttpGet("[Action]")]
        public async Task<IActionResult> GetAllpage(
            int start = 0, int length = 10,
            string sortColumn = "", string sortColumnDir = "asc",
            string searchValue = "", long? industryId = null, long? subIndustryId = null)
        {
            try
            {
                var data = await _clientCompaniesRepository.GetAllClientCompanies(
                    start, length, sortColumn, sortColumnDir, searchValue , industryId, subIndustryId);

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
        public async Task<IActionResult> Add(ClientCompanies clientCompany)
        {
            try
            {
                var Company_Name = _validation.ValidateRequired(clientCompany.Company_Name, "Company Name"); 
                if (!Company_Name.IsSuccess) { return Ok(Company_Name); }
                var Contact_Person = _validation.ValidateRequired(clientCompany.Contact_Person, "Contact Person"); 
                if (!Contact_Person.IsSuccess) { return Ok(Contact_Person); }
                var mobileValidation = _validation.ValidateMobile(clientCompany.Mobile_No);
                if (!mobileValidation.IsSuccess) { return Ok(mobileValidation); }
                var email = _validation.ValidateEmail(clientCompany.Email);
                if (!email.IsSuccess) { return Ok(email); }

               
                var (IsSuccess, Message, Id, Extra) = await _clientCompaniesRepository.AddOrUpdateClientCompany(clientCompany);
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
                var data = await _clientCompaniesRepository.GetClientCompanyById(id);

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
                var (IsSuccess, Message, Id, Extra) = await _clientCompaniesRepository.DeleteByClientCompanyId(id);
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

