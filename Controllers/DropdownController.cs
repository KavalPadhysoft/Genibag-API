using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using System.Data;

namespace GenieBagSolution.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DropdownController : ControllerBase
    {
        private readonly IRepositoryBase<Dropdownname> _repositoryBase;
        private readonly IRepositoryBase<Lov_Master> _Base;
        private readonly IRepositoryBase<ClientCompanyDropdown> _ClientCompanyDropdown;
        private readonly IRepositoryBase<IndustryDropdown> _IndustryDropdown;
        private readonly IRepositoryBase<KeySkillsDropdown> _KeySkillsDropdown;
        private readonly CommonViewModel CommonViewModel = new();
        public DropdownController(IRepositoryBase<Dropdownname> repositoryBase, IRepositoryBase<Lov_Master> Base, IRepositoryBase<ClientCompanyDropdown> clientcompanydropdown, IRepositoryBase<IndustryDropdown> industrydropdown, IRepositoryBase<KeySkillsDropdown> keyskillsdropdown)
        {
            _repositoryBase = repositoryBase;
            _Base = Base;
            _ClientCompanyDropdown = clientcompanydropdown;
            _IndustryDropdown = industrydropdown;
            _KeySkillsDropdown = keyskillsdropdown;
        }

        [HttpGet("[Action]")]
        public IActionResult LovMaster(string Lov_column)
        {
            try
            {

                var parameters1 = new[]
                {
                   new SqlParameter("@LOV_Column", Lov_column)
                };

                var data = _Base.ExecuteForDropdown("Sp_Love_Combo", parameters1);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = data;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;

                string actionName = ControllerContext.RouteData.Values["action"]?.ToString();
                string controllerName = ControllerContext.RouteData.Values["controller"]?.ToString();
                string requestUrl = $"{Request?.Scheme}://{Request?.Host}{Request?.Path}{Request?.QueryString}";
                string userAgent = Request?.Headers["User-Agent"].ToString(); //broser name and servion
                string clientIp = HttpContext.Connection?.RemoteIpAddress?.ToString();
                string requestPayload = System.Text.Json.JsonSerializer.Serialize(new { Lov_column });
                long? userId = AppHttpContextAccessor.JwtUserId;
                var log = new ErrorLog
                {
                    ApplicationName = AppHttpContextAccessor.ApplicationName,
                    ControllerName = controllerName + "_" + actionName,
                    ErrorMessage = ex.Message,
                    ErrorType = ex.GetType().FullName,
                    StackTrace = ex.ToString(),
                    RequestUrl = requestUrl,
                    RequestPayload = requestPayload,
                    UserAgent = userAgent,
                    UserId = userId,
                    ClientIP = clientIp,

                    CreatedBy = User?.Identity?.Name
                };

                LogEntry.InsertLogEntry(log);
            }
            return Ok(CommonViewModel);
        }

        [HttpGet("[Action]")]
        public IActionResult UserName()
        {
            try
            {

                var data = _repositoryBase.ExecuteForDropdown("SP_GetusersList");

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = data;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;


                string actionName = ControllerContext.RouteData.Values["action"]?.ToString();
                string controllerName = ControllerContext.RouteData.Values["controller"]?.ToString();
                string requestUrl = $"{Request?.Scheme}://{Request?.Host}{Request?.Path}{Request?.QueryString}";
                string userAgent = Request?.Headers["User-Agent"].ToString(); //broser name and servion
                string clientIp = HttpContext.Connection?.RemoteIpAddress?.ToString();
                string requestPayload = null;
                long? userId = AppHttpContextAccessor.JwtUserId;
                var log = new ErrorLog
                {
                    ApplicationName = AppHttpContextAccessor.ApplicationName,
                    ControllerName = controllerName + "_" + actionName,
                    ErrorMessage = ex.Message,
                    ErrorType = ex.GetType().FullName,
                    StackTrace = ex.ToString(),
                    RequestUrl = requestUrl,
                    RequestPayload = requestPayload,
                    UserAgent = userAgent,
                    UserId = userId,
                    ClientIP = clientIp,

                    CreatedBy = User?.Identity?.Name
                };

                LogEntry.InsertLogEntry(log);
            }
            return Ok(CommonViewModel);
        }

        [HttpGet("[Action]")]
        public IActionResult RoleName()
        {
            try
            {

                var data = _repositoryBase.ExecuteForDropdown("SP_GetRoleList");

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = data;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;

                string actionName = ControllerContext.RouteData.Values["action"]?.ToString();
                string controllerName = ControllerContext.RouteData.Values["controller"]?.ToString();
                string requestUrl = $"{Request?.Scheme}://{Request?.Host}{Request?.Path}{Request?.QueryString}";
                string userAgent = Request?.Headers["User-Agent"].ToString(); //broser name and servion
                string clientIp = HttpContext.Connection?.RemoteIpAddress?.ToString();
                string requestPayload = null;
                long? userId = AppHttpContextAccessor.JwtUserId;
                var log = new ErrorLog
                {
                    ApplicationName = AppHttpContextAccessor.ApplicationName,
                    ControllerName = controllerName + "_" + actionName,
                    ErrorMessage = ex.Message,
                    ErrorType = ex.GetType().FullName,
                    StackTrace = ex.ToString(),
                    RequestUrl = requestUrl,
                    RequestPayload = requestPayload,
                    UserAgent = userAgent,
                    UserId = userId,
                    ClientIP = clientIp,

                    CreatedBy = User?.Identity?.Name
                };

                LogEntry.InsertLogEntry(log);
            }
            return Ok(CommonViewModel);
        }

        [HttpGet("[Action]")]
        public IActionResult MenuList()
        {
            try
            {
                // only child name get
                var data = _repositoryBase.ExecuteForDropdown("SP_GetMenuList");

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = data;
            }
            catch (Exception ex)
            {
                CommonViewModel.IsSuccess = false;
                CommonViewModel.StatusCode = ResponseStatusCode.Error;
                CommonViewModel.Message = ex.Message;

                string actionName = ControllerContext.RouteData.Values["action"]?.ToString();
                string controllerName = ControllerContext.RouteData.Values["controller"]?.ToString();
                string requestUrl = $"{Request?.Scheme}://{Request?.Host}{Request?.Path}{Request?.QueryString}";
                string userAgent = Request?.Headers["User-Agent"].ToString(); //broser name and servion
                string clientIp = HttpContext.Connection?.RemoteIpAddress?.ToString();
                string requestPayload = null;
                long? userId = AppHttpContextAccessor.JwtUserId;
                var log = new ErrorLog
                {
                    ApplicationName = AppHttpContextAccessor.ApplicationName,
                    ControllerName = controllerName + "_" + actionName,
                    ErrorMessage = ex.Message,
                    ErrorType = ex.GetType().FullName,
                    StackTrace = ex.ToString(),
                    RequestUrl = requestUrl,
                    RequestPayload = requestPayload,
                    UserAgent = userAgent,
                    UserId = userId,
                    ClientIP = clientIp,

                    CreatedBy = User?.Identity?.Name
                };

                LogEntry.InsertLogEntry(log);
            }
            return Ok(CommonViewModel);
        }

        [HttpGet("[Action]")]
        public IActionResult Industry()
        {
            try
            {
                var parameters = new[]
                {
                    new SqlParameter("@Id", 0),
                    new SqlParameter("@Parent_Id", 0)
                };

                var result = _IndustryDropdown.ExecuteWithPagination(
                    "SP_Industry_SubIndustry_Get",
                    parameters,
                    0,
                    1000,
                    "Name",
                    "ASC",
                    string.Empty);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = result.Data;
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
        public IActionResult SubIndustry(long ParentId)
        {
            try
            {
                var parameters = new[]
                {
                    new SqlParameter("@Id", 0),
                    new SqlParameter("@Parent_Id", ParentId)
                };

                var result = _IndustryDropdown.ExecuteWithPagination(
                    "SP_Industry_SubIndustry_Get",
                    parameters,
                    0,
                    1000,
                    "Name",
                    "ASC",
                    string.Empty);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = result.Data;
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
        public IActionResult KeySkills()
        {
            try
            {
                var parameters = new[]
                {
                    new SqlParameter("@Id", 0),
                    new SqlParameter("@Parent_Id", 0)
                };

                var result = _KeySkillsDropdown.ExecuteWithPagination(
                    "SP_KeySkills_SubKeySkills_Get",
                    parameters,
                    0,
                    1000,
                    "Skill",
                    "ASC",
                    string.Empty);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = result.Data;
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
        public IActionResult SubSkills(long ParentId)
        {
            try
            {
                if (ParentId <= 0)
                {
                    CommonViewModel.IsSuccess = true;
                    CommonViewModel.StatusCode = ResponseStatusCode.Success;
                    CommonViewModel.Data = Array.Empty<KeySkillsDropdown>();
                    return Ok(CommonViewModel);
                }

                var parameters = new[]
                {
                    new SqlParameter("@Id", 0),
                    new SqlParameter("@Parent_Id", ParentId)
                };

                var result = _KeySkillsDropdown.ExecuteWithPagination(
                    "SP_KeySkills_SubKeySkills_Get",
                    parameters,
                    0,
                    1000,
                    "Skill",
                    "ASC",
                    string.Empty);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = result.Data;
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
        public IActionResult ClientCompany()
        {
            try
            {
                var result = _ClientCompanyDropdown.ExecuteWithPagination(
                    "SP_ClientCompanies_Get",
                    null,
                    0,
                    1000,
                    "Company_Name",
                    "ASC",
                    string.Empty);

                CommonViewModel.IsSuccess = true;
                CommonViewModel.StatusCode = ResponseStatusCode.Success;
                CommonViewModel.Data = result.Data
                    .Where(company => !string.IsNullOrWhiteSpace(company.Company_Name));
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
        public IActionResult Country()
        {
            try
            {
                var data = _repositoryBase.ExecuteForDropdown("SP_GetCountryList");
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

        [HttpGet("[Action]")]
        public IActionResult State(string countryId)
        {
            try
            {
                if (!long.TryParse(countryId, out var selectedCountryId) || selectedCountryId <= 0)
                {
                    CommonViewModel.IsSuccess = true;
                    CommonViewModel.StatusCode = ResponseStatusCode.Success;
                    CommonViewModel.Data = Array.Empty<Dropdownname>();
                    return Ok(CommonViewModel);
                }

                var parameters = new[]
                {
                    new SqlParameter("@CountryId", selectedCountryId)
                };
                var data = _repositoryBase.ExecuteForDropdown("SP_GetStateList", parameters);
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

        [HttpGet("[Action]")]
        public IActionResult City(string countryId, string stateId)
        {
            try
            {
                if (!long.TryParse(countryId, out var selectedCountryId)
                    || !long.TryParse(stateId, out var selectedStateId)
                    || selectedCountryId <= 0
                    || selectedStateId <= 0)
                {
                    CommonViewModel.IsSuccess = true;
                    CommonViewModel.StatusCode = ResponseStatusCode.Success;
                    CommonViewModel.Data = Array.Empty<Dropdownname>();
                    return Ok(CommonViewModel);
                }

                var parameters = new[]
                {
                    new SqlParameter("@CountryId", selectedCountryId),
                    new SqlParameter("@StateId", selectedStateId)
                };
                var data = _repositoryBase.ExecuteForDropdown("SP_GetCityList", parameters);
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

    }
}
