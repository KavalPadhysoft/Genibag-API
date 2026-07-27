using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.RecruitmentRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GenieBagSolution.Controllers;

[ApiController, Authorize, Route("api/follow-ups")]
public sealed class FollowUpsController(IRecruitmentRepository repository) : RecruitmentControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? tab, [FromQuery] string? search, [FromQuery] string? status, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10) => Success(await repository.List<FollowUpDto>("SP_FollowUps_List", new Dictionary<string, object?> { ["Tab"] = tab, ["Search"] = search, ["Status"] = status }, pageNumber, pageSize));
    [HttpGet("summary-counts")]
    public async Task<IActionResult> Summary() => Success(await repository.Single<FollowUpSummary>("SP_FollowUps_Summary", new Dictionary<string, object?>()) ?? new());
    [HttpGet("{id:long}")]
    public async Task<IActionResult> Get(long id) { var item = await repository.Single<FollowUpDto>("SP_FollowUps_Get", new Dictionary<string, object?> { ["FollowUpId"] = id }); return item == null ? NotFound() : Success(item); }
    [HttpPost]
    public async Task<IActionResult> Create(FollowUpDto model) { try { var id = await repository.Save("SP_FollowUps_Save", model, UserId); return Success(new { followUpId = id }, "Follow-up created successfully.", 201); } catch (Exception ex) { return Failure(ex); } }
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, FollowUpDto model) { try { model.FollowUpId = id; await repository.Save("SP_FollowUps_Save", model, UserId); return Success(null, "Follow-up updated successfully."); } catch (Exception ex) { return Failure(ex); } }
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id) { try { await repository.Deactivate("SP_FollowUps_Deactivate", id, UserId); return NoContent(); } catch (Exception ex) { return Failure(ex); } }
}
