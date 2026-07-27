using GenieBagSolution.Infra;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace GenieBagSolution.Controllers;

public abstract class RecruitmentControllerBase : ControllerBase
{
    protected long UserId => AppHttpContextAccessor.JwtUserId;
    protected IActionResult Success(object? data = null, string? message = null, int status = 200) => StatusCode(status, new CommonViewModel { IsSuccess = true, StatusCode = status, Message = message, Data = data });
    protected IActionResult Failure(Exception exception)
    {
        var conflict = exception is SqlException sql && sql.Number >= 50000;
        var status = conflict ? StatusCodes.Status409Conflict : StatusCodes.Status500InternalServerError;
        return StatusCode(status, new CommonViewModel { IsSuccess = false, StatusCode = status, Message = exception.Message });
    }
}
