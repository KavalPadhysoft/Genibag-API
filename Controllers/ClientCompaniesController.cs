using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.ClientCompaniesRepository;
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
                NormalizeClientCompany(clientCompany);
                var validation = ValidateClientCompany(clientCompany);
                if (!validation.IsSuccess) { return Ok(validation); }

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

        private static void NormalizeClientCompany(ClientCompanies clientCompany)
        {
            clientCompany.Company_Name = (clientCompany.Company_Name ?? string.Empty).Trim();
            clientCompany.Contact_Person = (clientCompany.Contact_Person ?? string.Empty).Trim();
            clientCompany.Designation = (clientCompany.Designation ?? string.Empty).Trim();
            clientCompany.Mobile_No = (clientCompany.Mobile_No ?? string.Empty).Trim();
            clientCompany.Alternate_Mobile_No = (clientCompany.Alternate_Mobile_No ?? string.Empty).Trim();
            clientCompany.Email = (clientCompany.Email ?? string.Empty).Trim();
            clientCompany.Website = (clientCompany.Website ?? string.Empty).Trim();
            clientCompany.Address = (clientCompany.Address ?? string.Empty).Trim();
            clientCompany.GST_No = (clientCompany.GST_No ?? string.Empty).Trim().ToUpperInvariant();
            clientCompany.Remarks = (clientCompany.Remarks ?? string.Empty).Trim();
        }

        private static CommonViewModel ValidateClientCompany(ClientCompanies clientCompany)
        {
            CommonViewModel Error(string message) => new()
            {
                IsSuccess = false,
                StatusCode = ResponseStatusCode.Error,
                Message = message
            };

            if (string.IsNullOrWhiteSpace(clientCompany.Company_Name)) return Error("Company name is required.");
            if (string.IsNullOrWhiteSpace(clientCompany.Contact_Person)) return Error("Contact person is required.");
            if (!Regex.IsMatch(clientCompany.Contact_Person, @"^[A-Za-z ]+$")) return Error("Contact person can contain alphabets and spaces only.");
            if ((clientCompany.Industry_Id ?? 0) <= 0) return Error("Industry is required.");
            if ((clientCompany.SubIndustry_Id ?? 0) <= 0) return Error("Sub Industry is required.");
            if (!Regex.IsMatch(clientCompany.Mobile_No, @"^\d{10}$")) return Error("Mobile number must be exactly 10 digits.");
            if (!string.IsNullOrWhiteSpace(clientCompany.Alternate_Mobile_No) && !Regex.IsMatch(clientCompany.Alternate_Mobile_No, @"^\d{10}$")) return Error("Alternate mobile number must be exactly 10 digits.");
            if (string.IsNullOrWhiteSpace(clientCompany.Email) || !Regex.IsMatch(clientCompany.Email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$")) return Error("Please enter a valid email address.");
            if (!string.IsNullOrWhiteSpace(clientCompany.Website) && !Uri.TryCreate(clientCompany.Website, UriKind.Absolute, out _)) return Error("Please enter a valid website URL.");
            if ((clientCompany.Country ?? 0) <= 0) return Error("Country is required.");
            if ((clientCompany.State_Id ?? 0) <= 0) return Error("State is required.");
            if ((clientCompany.City ?? 0) <= 0) return Error("City is required.");
            if (!string.IsNullOrWhiteSpace(clientCompany.GST_No) && !Regex.IsMatch(clientCompany.GST_No, @"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$")) return Error("Please enter a valid GST number.");
            if ((clientCompany.Address?.Length ?? 0) > 250) return Error("Address cannot exceed 250 characters.");
            if ((clientCompany.Remarks?.Length ?? 0) > 200) return Error("Remarks cannot exceed 200 characters.");

            return new CommonViewModel { IsSuccess = true };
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

