using System.Text.Json;
using HR.Application.DTOs.Employees;
using HR.Application.DTOs.Lifecycle;
using HR.Application.Exceptions;
using HR.Domain.Constants;
using HR.Domain.Entities;

namespace HR.Application.Services.Lifecycle;

public sealed partial class LifecycleService
{
    // Lưu đầu vào tiếp nhận để HR bàn giao và xin xác nhận trước khi tạo nhân viên.
    public async Task<HrProcessDto> StartOnboardingProcessAsync(
        StartOnboardingProcessRequest request, CancellationToken cancellationToken)
    {
        await PrepareOnboardingAsync(request.Data, cancellationToken);
        var process = NewOnboardingProcess(request.Data, request.RequireManagerApproval);
        if (request.Checklist is { Count: > 0 })
        {
            process.Checklist = NormalizeChecklist(request.Checklist).Select(item => new ProcessChecklistItem
            {
                Title = item.Title, SortOrder = item.SortOrder, IsRequired = item.IsRequired
            }).ToList();
        }
        await lifecycle.AddProcessAsync(process, cancellationToken);
        await lifecycle.SaveChangesInTransactionAsync(cancellationToken);
        return ToProcessDto(process);
    }

    // Lấy hồ sơ tiếp nhận đã lưu để tiếp tục các bước còn lại.
    public async Task<IReadOnlyList<HrProcessDto>> ListOnboardingProcessesAsync(CancellationToken cancellationToken) =>
        (await lifecycle.ListProcessesAsync(HrProcess.OnboardingType, null, cancellationToken))
            .Select(ToProcessDto).ToArray();

    public async Task<HrProcessDto> GetProcessDetailsAsync(Guid id, CancellationToken cancellationToken) =>
        ToProcessDto(await GetProcessAsync(id, cancellationToken));

    // Cập nhật thông tin tiếp nhận; quyết định cũ hết áp dụng nếu dữ liệu đã duyệt thay đổi.
    public async Task<HrProcessDto> UpdateOnboardingProcessAsync(Guid id, UpdateOnboardingProcessRequest request,
        CancellationToken cancellationToken)
    {
        var process = await GetOpenOnboardingProcessAsync(id, request.ExpectedVersion, cancellationToken);
        await PrepareOnboardingAsync(request.Data, cancellationToken);
        var updated = NormalizeOnboardingDraft(request.Data);
        if (ReadOnboardingDraft(process) != updated)
        {
            StoreOnboardingDraft(process, updated);
            process.InvalidateManagerApproval();
            process.UpdatedAt = clock.GetUtcNow().UtcDateTime;
            await lifecycle.SaveChangesInTransactionAsync(cancellationToken);
        }
        return ToProcessDto(process);
    }

    // Hoàn thành hoặc mở lại một hạng mục tiếp nhận.
    public async Task<HrProcessDto> UpdateOnboardingChecklistAsync(Guid id, Guid itemId,
        UpdateOffboardingChecklistRequest request, CancellationToken cancellationToken)
    {
        var process = await GetOpenOnboardingProcessAsync(id, request.ExpectedVersion, cancellationToken);
        var item = process.Checklist.SingleOrDefault(item => item.ItemId == itemId)
            ?? throw new HrException(404, "ChecklistItemNotFound", "Không tìm thấy hạng mục tiếp nhận.");
        item.CompletionNote = NormalizeNote(request.CompletionNote);
        var now = clock.GetUtcNow().UtcDateTime;
        if (request.IsCompleted) item.MarkCompleted(now);
        else item.Reopen();
        process.UpdatedAt = now;
        await lifecycle.SaveChangesInTransactionAsync(cancellationToken);
        return ToProcessDto(process);
    }

    // Tạo nhân viên và công tác đầu tiên cùng với kết quả hoàn tất quy trình.
    public async Task<OnboardingResultDto> CompleteOnboardingProcessAsync(Guid id, ProcessVersionRequest request,
        CancellationToken cancellationToken)
    {
        var process = await GetOpenOnboardingProcessAsync(id, request.ExpectedVersion, cancellationToken);
        if (!process.HasManagerApproval())
            throw new HrException(409, "ManagerApprovalRequired", "Cần Manager chấp thuận trước khi hoàn tất tiếp nhận.");
        if (!process.CanComplete())
            throw new HrException(422, "ChecklistIncomplete", "Cần hoàn thành các hạng mục bắt buộc trước khi tiếp nhận.");
        var draft = ReadOnboardingDraft(process)
            ?? throw new HrException(409, "OnboardingDraftMissing", "Quy trình không còn dữ liệu tiếp nhận.");
        var (employee, assignment) = await PrepareOnboardingAsync(draft, cancellationToken);
        await lifecycle.AddOnboardingAsync(employee, assignment, cancellationToken);
        process.Employee = employee;
        process.EmployeeId = employee.EmployeeId;
        process.Complete(clock.GetUtcNow().UtcDateTime);
        await lifecycle.SaveChangesInTransactionAsync(cancellationToken);
        return ToOnboardingResult(employee, assignment);
    }

    // Đưa quy trình vào danh sách cần Manager xác nhận.
    public async Task<HrProcessDto> RequestManagerApprovalAsync(Guid id, ProcessVersionRequest request,
        CancellationToken cancellationToken)
    {
        var process = await GetProcessAsync(id, cancellationToken);
        EnsureOpenProcessVersion(process, request.ExpectedVersion);
        if (process.Status != LifecycleStatuses.InProgress || !process.RequireManagerApproval || process.HasManagerApproval())
            throw new HrException(409, "ApprovalNotRequestable", "Quy trình hiện tại không thể gửi yêu cầu xác nhận.");
        process.RequestManagerApproval();
        process.UpdatedAt = clock.GetUtcNow().UtcDateTime;
        if (process.Offboarding is { } record) record.UpdatedAt = process.UpdatedAt;
        await lifecycle.SaveChangesInTransactionAsync(cancellationToken);
        return ToProcessDto(process);
    }

    // Trả phần tóm tắt cần duyệt cho Manager, tránh gửi hồ sơ cá nhân hoặc lương của người được tiếp nhận.
    public async Task<IReadOnlyList<ManagerProcessDto>> ListManagerQueueAsync(Guid managerId,
        CancellationToken cancellationToken)
    {
        await EnsureManagerAsync(managerId, cancellationToken);
        var queue = await lifecycle.ListProcessesAsync(null, LifecycleStatuses.WaitingManager, cancellationToken);
        return queue.Where(process => process.EmployeeId != managerId).Select(process =>
        {
            var draft = ReadOnboardingDraft(process);
            return new ManagerProcessDto(process.ProcessId, process.ProcessType, process.Version,
                process.Employee?.EmployeeCode ?? draft?.Employee.EmployeeCode ?? string.Empty,
                process.Employee?.FullName ?? draft?.Employee.FullName ?? string.Empty,
                process.StartDate ?? process.Offboarding?.LastWorkingDate, process.Notes ?? process.Offboarding?.Notes);
        }).ToArray();
    }

    // Lưu quyết định của người đang giữ chức vụ quản lý vào đúng phiên bản/vòng xác nhận.
    public async Task<ManagerApprovalDto> ReviewProcessAsync(Guid id, Guid managerId, ManagerReviewRequest request,
        CancellationToken cancellationToken)
    {
        await EnsureManagerAsync(managerId, cancellationToken);
        var process = await GetProcessAsync(id, cancellationToken);
        EnsureOpenProcessVersion(process, request.ExpectedVersion);
        if (process.EmployeeId == managerId)
            throw new HrException(403, "SelfApprovalForbidden", "Không thể xác nhận quy trình nghỉ việc của chính mình.");
        if (process.Status != LifecycleStatuses.WaitingManager)
            throw new HrException(409, "ProcessNotWaiting", "Quy trình không còn chờ Manager xác nhận.");

        var decision = (request.Decision ?? string.Empty).Trim().ToUpperInvariant();
        if (decision is not (ManagerApproval.Approved or ManagerApproval.Rejected or ManagerApproval.NeedMoreInfo))
            throw new HrException(400, "InvalidManagerDecision", "Quyết định xác nhận không hợp lệ.");
        var approval = new ManagerApproval
        {
            ManagerId = managerId,
            Decision = decision,
            Comment = NormalizeNote(request.Comment),
            DecidedAt = clock.GetUtcNow().UtcDateTime
        };
        if ((approval.Decision == ManagerApproval.Rejected || approval.RequiresMoreInfo()) && approval.Comment is null)
            throw new HrException(400, "ManagerReasonRequired", "Cần ghi lý do từ chối hoặc thông tin cần bổ sung.");
        process.RecordManagerDecision(approval);
        if (process.Offboarding is { } record) record.UpdatedAt = process.UpdatedAt;
        await lifecycle.SaveChangesInTransactionAsync(cancellationToken);
        return ToApprovalDto(approval);
    }

    private async Task EnsureManagerAsync(Guid id, CancellationToken cancellationToken)
    {
        var manager = await employees.GetReadOnlyByIdAsync(id, cancellationToken);
        if (manager?.Status != EmployeeStatuses.Active || manager.Position?.Status != OrgStatuses.Active
            || manager.Position?.SeniorityLevel is not (PositionSeniorityLevels.Manager
                or PositionSeniorityLevels.Director or PositionSeniorityLevels.Executive))
            throw new HrException(403, "ManagerRequired", "Người xác nhận cần có chức vụ quản lý đang hiệu lực.");
    }

    private async Task<HrProcess> GetProcessAsync(Guid id, CancellationToken cancellationToken) =>
        await lifecycle.GetProcessAsync(id, cancellationToken)
        ?? throw new HrException(404, "ProcessNotFound", "Không tìm thấy quy trình nhân sự.");

    private async Task<HrProcess> GetOpenOnboardingProcessAsync(Guid id, int expectedVersion, CancellationToken cancellationToken)
    {
        var process = await GetProcessAsync(id, cancellationToken);
        if (!process.IsOnboarding())
            throw new HrException(404, "OnboardingNotFound", "Không tìm thấy quy trình tiếp nhận.");
        EnsureOpenProcessVersion(process, expectedVersion);
        return process;
    }

    private static void EnsureOpenProcessVersion(HrProcess process, int expectedVersion)
    {
        if (process.Status == LifecycleStatuses.Completed || process.Version != expectedVersion)
            throw new HrException(409, "LifecycleChanged", "Quy trình đã thay đổi hoặc hoàn tất. Hãy tải lại.");
    }

    private HrProcess NewOnboardingProcess(StartOnboardingRequest request, bool requireManagerApproval)
    {
        var now = clock.GetUtcNow().UtcDateTime;
        var process = new HrProcess { RequireManagerApproval = requireManagerApproval, CreatedAt = now, UpdatedAt = now };
        StoreOnboardingDraft(process, NormalizeOnboardingDraft(request));
        return process;
    }

    private static StartOnboardingRequest NormalizeOnboardingDraft(StartOnboardingRequest request) =>
        request with { Notes = NormalizeNote(request.Notes) };

    private static void StoreOnboardingDraft(HrProcess process, StartOnboardingRequest request)
    {
        process.DraftEmployeeJson = JsonSerializer.Serialize(request.Employee);
        process.StartDate = request.StartDate;
        process.DepartmentId = request.DepartmentId;
        process.PositionId = request.PositionId;
        process.Notes = request.Notes;
    }

    private static StartOnboardingRequest? ReadOnboardingDraft(HrProcess process) =>
        process.DraftEmployeeJson is { } json && process.StartDate is { } start
        && process.DepartmentId is { } department && process.PositionId is { } position
        && JsonSerializer.Deserialize<CreateEmployeeRequest>(json) is { } employee
            ? new StartOnboardingRequest(employee, start, department, position, process.Notes)
            : null;

    private static HrProcessDto ToProcessDto(HrProcess process)
    {
        var draft = ReadOnboardingDraft(process);
        return new HrProcessDto(process.ProcessId, process.ProcessType, process.Status, process.Version,
            process.EmployeeId, process.OffboardingRecordId,
            process.Employee?.EmployeeCode ?? draft?.Employee.EmployeeCode ?? string.Empty,
            process.Employee?.FullName ?? draft?.Employee.FullName ?? string.Empty, process.RequireManagerApproval,
            process.HasManagerApproval(), process.CanComplete(), process.CreatedAt, process.CompletedAt, draft,
            process.Checklist.OrderBy(item => item.SortOrder).Select(item => new ProcessChecklistItemDto(
                item.ItemId, item.Title, item.IsRequired, item.IsCompleted, item.CompletionNote, item.CompletedAt)).ToArray(),
            process.Approvals.OrderByDescending(approval => approval.Round).Select(ToApprovalDto).ToArray());
    }

    private static ManagerApprovalDto ToApprovalDto(ManagerApproval approval) =>
        new(approval.ManagerId, approval.Decision, approval.Comment, approval.DecidedAt, approval.Round);
}
