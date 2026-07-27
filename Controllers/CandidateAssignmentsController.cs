using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.RecruitmentRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GenieBagSolution.Controllers;

[ApiController, Authorize, Route("api/candidate-assignments")]
public sealed class CandidateAssignmentsController(IRecruitmentRepository repository) : RecruitmentControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? search, [FromQuery] string? status, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        => Success(await repository.List<CandidateAssignmentDto>("SP_CandidateAssignments_List", new Dictionary<string, object?> { ["Search"] = search, ["Status"] = status }, pageNumber, pageSize));
    [HttpGet("{id:long}")]
    public async Task<IActionResult> Get(long id) { var item = await repository.Single<CandidateAssignmentDto>("SP_CandidateAssignments_Get", new Dictionary<string, object?> { ["CandidateAssignmentId"] = id }); return item == null ? NotFound() : Success(item); }
    [HttpPost]
    public async Task<IActionResult> Create(CandidateAssignmentDto model) { try { var id = await repository.Save("SP_CandidateAssignments_Save", model, UserId); return Success(new { candidateAssignmentId = id }, "Candidate assigned successfully.", 201); } catch (Exception ex) { return Failure(ex); } }
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, CandidateAssignmentDto model) { try { model.CandidateAssignmentId = id; await repository.Save("SP_CandidateAssignments_Save", model, UserId); return Success(null, "Assignment updated successfully."); } catch (Exception ex) { return Failure(ex); } }
    [HttpPatch("{id:long}/status")]
    public async Task<IActionResult> Status(long id, [FromBody] StatusChange request) { try { await repository.Save("SP_CandidateAssignments_Status", new { CandidateAssignmentId = id, ApplicationStatus = request.Status }, UserId); return Success(); } catch (Exception ex) { return Failure(ex); } }
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id) { try { await repository.Deactivate("SP_CandidateAssignments_Deactivate", id, UserId); return NoContent(); } catch (Exception ex) { return Failure(ex); } }
    public sealed record StatusChange(string Status);
}
