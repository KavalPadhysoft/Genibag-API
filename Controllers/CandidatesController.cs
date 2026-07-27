using GenieBagSolution.Models;
using GenieBagSolution.ServiceRepository.RecruitmentRepository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GenieBagSolution.Controllers;

[ApiController, Authorize, Route("api/candidates")]
public sealed class CandidatesController(IRecruitmentRepository repository) : RecruitmentControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? search, [FromQuery] string? status, [FromQuery] string? source, [FromQuery] string? city, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        => Success(await repository.List<CandidateDto>("SP_Candidates_List", new Dictionary<string, object?> { ["Search"] = search, ["Status"] = status, ["Source"] = source, ["City"] = city }, pageNumber, pageSize));

    [HttpGet("{id:long}")]
    public async Task<IActionResult> Get(long id) { var item = await repository.Single<CandidateDto>("SP_Candidates_Get", new Dictionary<string, object?> { ["CandidateId"] = id }); return item == null ? NotFound() : Success(item); }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CandidateDto model)
    { try { var id = await repository.Save("SP_Candidates_Save", model, UserId); return Success(new { candidateId = id }, "Candidate created successfully.", 201); } catch (Exception ex) { return Failure(ex); } }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] CandidateDto model)
    { try { model.CandidateId = id; await repository.Save("SP_Candidates_Save", model, UserId); return Success(null, "Candidate updated successfully."); } catch (Exception ex) { return Failure(ex); } }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id) { try { await repository.Deactivate("SP_Candidates_Deactivate", id, UserId); return NoContent(); } catch (Exception ex) { return Failure(ex); } }

    [HttpPost("{id:long}/cv")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UploadCv(long id, IFormFile file) => await Upload(id, file, "CV", 10 * 1024 * 1024, [".pdf", ".doc", ".docx"]);

    [HttpGet("{id:long}/cv")]
    public async Task<IActionResult> DownloadCv(long id) { var file = await repository.GetCandidateFile(id, "CV"); return file == null ? NotFound() : File(file.Content, file.ContentType, file.FileName); }

    [HttpPost("{id:long}/photo")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<IActionResult> UploadPhoto(long id, IFormFile file) => await Upload(id, file, "PHOTO", 5 * 1024 * 1024, [".jpg", ".jpeg", ".png", ".webp"]);

    [HttpGet("{id:long}/photo")]
    public async Task<IActionResult> Photo(long id) { var file = await repository.GetCandidateFile(id, "PHOTO"); return file == null ? NotFound() : File(file.Content, file.ContentType); }

    private async Task<IActionResult> Upload(long id, IFormFile file, string fileType, long maxBytes, HashSet<string> extensions)
    {
        if (file == null || file.Length == 0) return BadRequest(new { success = false, message = "Please select a file." });
        if (file.Length > maxBytes) return BadRequest(new { success = false, message = $"File cannot exceed {maxBytes / 1024 / 1024} MB." });
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!extensions.Contains(extension)) return BadRequest(new { success = false, message = "Unsupported file type." });
        await using var stream = new MemoryStream(); await file.CopyToAsync(stream);
        await repository.SaveCandidateFile(id, fileType, stream.ToArray(), Path.GetFileName(file.FileName), file.ContentType, UserId);
        return Success(null, fileType == "CV" ? "CV uploaded successfully." : "Photo uploaded successfully.");
    }
}
