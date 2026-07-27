using GenieBagSolution.ServiceRepository.RecruitmentRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GenieBagSolution.Controllers;

[ApiController, Authorize, Route("api/dropdowns")]
public sealed class RecruitmentDropdownsController(IRecruitmentRepository repository) : RecruitmentControllerBase
{
    private static readonly IReadOnlyDictionary<string, string> LovTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        ["candidate-statuses"] = "CANDIDATE_STATUS", ["candidate-sources"] = "CANDIDATE_SOURCE", ["genders"] = "GENDER",
        ["application-statuses"] = "APPLICATION_STATUS", ["interview-rounds"] = "INTERVIEW_ROUND", ["interview-modes"] = "INTERVIEW_MODE",
        ["interview-statuses"] = "INTERVIEW_STATUS", ["interview-results"] = "INTERVIEW_RESULT", ["follow-up-types"] = "FOLLOWUP_TYPE",
        ["follow-up-statuses"] = "FOLLOWUP_STATUS", ["job-statuses"] = "JOB_STATUS", ["client-statuses"] = "CLIENT_STATUS",
        ["job-priorities"] = "JOB_PRIORITY", ["work-modes"] = "WORK_MODE", ["notice-periods"] = "NOTICE_PERIOD"
    };

    [HttpGet("{type}")]
    public async Task<IActionResult> Lov(string type)
    {
        if (!LovTypes.TryGetValue(type, out var column)) return NotFound(new { success = false, message = "Unknown dropdown type." });
        return Success(await repository.Dropdown("SP_Recruitment_Lov_Dropdown", new Dictionary<string, object?> { ["LovColumn"] = column }));
    }

    [HttpGet("candidates")]
    public async Task<IActionResult> Candidates([FromQuery] string? search, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
        => Success(await repository.Dropdown("SP_Recruitment_Candidates_Dropdown", new Dictionary<string, object?> { ["Search"] = search, ["PageNumber"] = pageNumber, ["PageSize"] = pageSize }));

    [HttpGet("job-openings-with-clients")]
    public async Task<IActionResult> Jobs([FromQuery] string? search, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
        => Success(await repository.Dropdown("SP_Recruitment_Jobs_Dropdown", new Dictionary<string, object?> { ["Search"] = search, ["PageNumber"] = pageNumber, ["PageSize"] = pageSize }));

    [HttpGet("candidate-assignments")]
    public async Task<IActionResult> Assignments([FromQuery] string? search, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
        => Success(await repository.Dropdown("SP_Recruitment_Assignments_Dropdown", new Dictionary<string, object?> { ["Search"] = search, ["PageNumber"] = pageNumber, ["PageSize"] = pageSize }));

    [HttpGet("users")]
    [HttpGet("interviewers")]
    public async Task<IActionResult> Users([FromQuery] string? search)
        => Success(await repository.Dropdown("SP_Recruitment_Users_Dropdown", new Dictionary<string, object?> { ["Search"] = search }));
}
