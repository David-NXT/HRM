using HR.API.Auth;
using HR.Application.DTOs.Lifecycle;
using HR.Application.Services.Lifecycle;
using Microsoft.AspNetCore.Mvc;

namespace HR.API.Controllers;

[ApiController]
[Route("lifecycle/manager-approvals")]
[ServiceFilter(typeof(EmployeeIdentityFilter))]
public sealed class ManagerApprovalsController(LifecycleService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ManagerProcessDto>>> List(CancellationToken cancellationToken) =>
        Ok(await service.ListManagerQueueAsync(CurrentEmployeeId, cancellationToken));

    [HttpPost("{id:guid}")]
    public async Task<ActionResult<ManagerApprovalDto>> Review(Guid id, ManagerReviewRequest request,
        CancellationToken cancellationToken) =>
        Ok(await service.ReviewProcessAsync(id, CurrentEmployeeId, request, cancellationToken));

    private Guid CurrentEmployeeId => (Guid)HttpContext.Items[EmployeeIdentityFilter.EmployeeIdItem]!;
}
