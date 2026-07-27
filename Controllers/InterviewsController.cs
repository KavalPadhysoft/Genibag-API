using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.RecruitmentRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GenieBagSolution.Controllers;

[ApiController, Authorize, Route("api/interviews")]
public sealed class InterviewsController(IRecruitmentRepository repository) : RecruitmentControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? search, [FromQuery] string? status, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10) => Success(await repository.List<InterviewDto>("SP_Interviews_List", new Dictionary<string, object?> { ["Search"] = search, ["Status"] = status }, pageNumber, pageSize));
    [HttpGet("{id:long}")]
    public async Task<IActionResult> Get(long id) { var item = await repository.Single<InterviewDto>("SP_Interviews_Get", new Dictionary<string, object?> { ["InterviewId"] = id }); return item == null ? NotFound() : Success(item); }
    [HttpPost]
    public async Task<IActionResult> Create(InterviewDto model) { if (model.ScheduledEnd <= model.ScheduledStart) return BadRequest(new { success = false, message = "End time must be later than start time." }); try { var id = await repository.Save("SP_Interviews_Save", model, UserId); return Success(new { interviewId = id }, "Interview scheduled successfully.", 201); } catch (Exception ex) { return Failure(ex); } }
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, InterviewDto model) { model.InterviewId = id; return await CreateOrUpdate(model); }
    [HttpPost("{id:long}/complete")]
    public async Task<IActionResult> Complete(long id, InterviewDto model) { model.InterviewId = id; model.InterviewStatus = "5"; return await CreateOrUpdate(model); }
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id) { try { await repository.Deactivate("SP_Interviews_Deactivate", id, UserId); return NoContent(); } catch (Exception ex) { return Failure(ex); } }
    private async Task<IActionResult> CreateOrUpdate(InterviewDto model) { if (model.ScheduledEnd <= model.ScheduledStart) return BadRequest(new { success = false, message = "End time must be later than start time." }); try { await repository.Save("SP_Interviews_Save", model, UserId); return Success(null, "Interview updated successfully."); } catch (Exception ex) { return Failure(ex); } }
}
