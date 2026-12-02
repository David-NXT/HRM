using HR.Application.DTOs.Lifecycle;
using HR.Application.Services.Lifecycle;
using HR.API.Auth;
using Microsoft.AspNetCore.Mvc;

namespace HR.API.Controllers;

[ApiController]
[Route("")]
[ServiceFilter(typeof(HrRoleFilter))]
public sealed class LifecycleController(LifecycleService service) : ControllerBase
{
    [HttpGet("lifecycle/options")]
    public async Task<ActionResult<LifecycleOptionsDto>> Options(CancellationToken cancellationToken) =>
        Ok(await service.GetOptionsAsync(cancellationToken));

    [HttpPost("onboarding")]
    public async Task<ActionResult<OnboardingResultDto>> Onboard(
        StartOnboardingRequest request, CancellationToken cancellationToken) =>
        StatusCode(StatusCodes.Status201Created, await service.StartOnboardingAsync(request, cancellationToken));

    [HttpPost("onboarding/processes")]
    public async Task<ActionResult<HrProcessDto>> StartOnboardingProcess(
        StartOnboardingProcessRequest request, CancellationToken cancellationToken) =>
        StatusCode(StatusCodes.Status201Created, await service.StartOnboardingProcessAsync(request, cancellationToken));

    [HttpGet("onboarding/processes")]
    public async Task<ActionResult<IReadOnlyList<HrProcessDto>>> ListOnboardingProcesses(CancellationToken cancellationToken) =>
        Ok(await service.ListOnboardingProcessesAsync(cancellationToken));

    [HttpPut("onboarding/processes/{id:guid}")]
    public async Task<ActionResult<HrProcessDto>> UpdateOnboardingProcess(Guid id,
        UpdateOnboardingProcessRequest request, CancellationToken cancellationToken) =>
        Ok(await service.UpdateOnboardingProcessAsync(id, request, cancellationToken));

    [HttpPut("onboarding/processes/{id:guid}/checklist/{itemId:guid}")]
    public async Task<ActionResult<HrProcessDto>> UpdateOnboardingChecklist(Guid id, Guid itemId,
        UpdateOffboardingChecklistRequest request, CancellationToken cancellationToken) =>
        Ok(await service.UpdateOnboardingChecklistAsync(id, itemId, request, cancellationToken));

    [HttpPost("onboarding/processes/{id:guid}/complete")]
    public async Task<ActionResult<OnboardingResultDto>> CompleteOnboardingProcess(Guid id,
        ProcessVersionRequest request, CancellationToken cancellationToken) =>
        StatusCode(StatusCodes.Status201Created, await service.CompleteOnboardingProcessAsync(id, request, cancellationToken));

    [HttpGet("lifecycle/processes/{id:guid}")]
    public async Task<ActionResult<HrProcessDto>> GetProcess(Guid id, CancellationToken cancellationToken) =>
        Ok(await service.GetProcessDetailsAsync(id, cancellationToken));

    [HttpPost("lifecycle/processes/{id:guid}/request-approval")]
    public async Task<ActionResult<HrProcessDto>> RequestManagerApproval(Guid id,
        ProcessVersionRequest request, CancellationToken cancellationToken) =>
        Ok(await service.RequestManagerApprovalAsync(id, request, cancellationToken));

    [HttpPost("offboarding")]
    public async Task<ActionResult<OffboardingDto>> StartOffboarding(
        StartOffboardingRequest request, CancellationToken cancellationToken) =>
        Ok(await service.StartOffboardingAsync(request, cancellationToken));

    [HttpGet("offboarding")]
    public async Task<ActionResult<IReadOnlyList<OffboardingDto>>> ListOffboardings(
        [FromQuery] Guid? employeeId, [FromQuery] string? status, CancellationToken cancellationToken) =>
        Ok(await service.ListOffboardingsAsync(employeeId, status, cancellationToken));

    [HttpGet("offboarding/{id:guid}")]
    public async Task<ActionResult<OffboardingDto>> GetOffboarding(Guid id, CancellationToken cancellationToken) =>
        Ok(await service.GetOffboardingAsync(id, cancellationToken));

    [HttpPut("offboarding/{id:guid}")]
    public async Task<ActionResult<OffboardingDto>> UpdateOffboarding(
        Guid id, UpdateOffboardingRequest request, CancellationToken cancellationToken) =>
        Ok(await service.UpdateOffboardingAsync(id, request, cancellationToken));

    [HttpPut("offboarding/{id:guid}/checklist/{itemId:guid}")]
    public async Task<ActionResult<OffboardingDto>> UpdateChecklist(
        Guid id, Guid itemId, UpdateOffboardingChecklistRequest request, CancellationToken cancellationToken) =>
        Ok(await service.UpdateChecklistAsync(id, itemId, request, cancellationToken));

    [HttpPost("offboarding/{id:guid}/complete")]
    public async Task<ActionResult<OffboardingDto>> CompleteOffboarding(
        Guid id, CompleteOffboardingRequest request, CancellationToken cancellationToken) =>
        Ok(await service.CompleteOffboardingAsync(id, request, cancellationToken));
}
