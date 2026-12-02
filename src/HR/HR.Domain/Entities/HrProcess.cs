using HR.Domain.Constants;

namespace HR.Domain.Entities;

public sealed class HrProcess
{
    public const string OnboardingType = "ONBOARDING";
    public const string OffboardingType = "OFFBOARDING";

    public Guid ProcessId { get; set; } = Guid.NewGuid();
    public string ProcessType { get; set; } = OnboardingType;
    public string Status { get; private set; } = LifecycleStatuses.InProgress;
    public Guid? EmployeeId { get; set; }
    public Guid? OffboardingRecordId { get; set; }
    public DateOnly? StartDate { get; set; }
    public Guid? DepartmentId { get; set; }
    public Guid? PositionId { get; set; }
    public string? DraftEmployeeJson { get; set; }
    public string? Notes { get; set; }
    public bool RequireManagerApproval { get; set; }
    public int ApprovalRound { get; private set; }
    public int Version { get; set; } = 1;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? CompletedAt { get; private set; }
    public Employee? Employee { get; set; }
    public OffboardingRecord? Offboarding { get; set; }
    public List<ProcessChecklistItem> Checklist { get; set; } = [];
    public List<ManagerApproval> Approvals { get; set; } = [];

    // Phân biệt quy trình tiếp nhận với quy trình nghỉ việc.
    public bool IsOnboarding() => ProcessType == OnboardingType;

    // Gửi một vòng xác nhận mới khi quy trình yêu cầu Manager.
    public void RequestManagerApproval()
    {
        if (!RequireManagerApproval || Status != LifecycleStatuses.InProgress || HasManagerApproval())
            throw new InvalidOperationException("Quy trình không thể gửi xác nhận ở trạng thái hiện tại.");

        ApprovalRound++;
        Status = LifecycleStatuses.WaitingManager;
    }

    // Kiểm tra dữ liệu bắt buộc, checklist và quyết định của vòng hiện tại.
    public bool CanComplete()
    {
        if (Status != LifecycleStatuses.InProgress || !HasManagerApproval())
            return false;

        if (IsOnboarding())
            return StartDate.HasValue && DepartmentId.HasValue && PositionId.HasValue
                && (EmployeeId.HasValue || !string.IsNullOrWhiteSpace(DraftEmployeeJson))
                && Checklist.All(item => !item.IsRequired || item.IsCompleted);

        return Offboarding is { LastWorkingDate.Year: >= 1900 } record
            && record.Checklist.All(item => !item.IsRequired || item.IsCompleted);
    }

    // Ghi nhận quy trình đã hoàn tất sau khi chuẩn bị các thay đổi cùng giao dịch.
    public void Complete(DateTime? now = null)
    {
        if (!CanComplete())
            throw new InvalidOperationException("Quy trình chưa đủ điều kiện hoàn tất.");

        Status = LifecycleStatuses.Completed;
        CompletedAt = UpdatedAt = now ?? DateTime.UtcNow;
        DraftEmployeeJson = null;
    }

    public bool HasManagerApproval() => !RequireManagerApproval
        || Approvals.Any(approval => approval.Round == ApprovalRound && approval.IsApproved());

    // Giữ lại các vòng trước để tra cứu nhưng yêu cầu xác nhận lại khi dữ liệu thay đổi.
    public void InvalidateManagerApproval()
    {
        if (!RequireManagerApproval || Status == LifecycleStatuses.Completed) return;
        if (Status == LifecycleStatuses.WaitingManager || HasManagerApproval()) ApprovalRound++;
        Status = LifecycleStatuses.InProgress;
    }

    // Lưu quyết định của Manager cho đúng vòng đang chờ.
    public void RecordManagerDecision(ManagerApproval approval)
    {
        if (Status != LifecycleStatuses.WaitingManager)
            throw new InvalidOperationException("Quy trình không chờ Manager xác nhận.");

        approval.ProcessId = ProcessId;
        approval.Round = ApprovalRound;
        Approvals.Add(approval);
        Status = LifecycleStatuses.InProgress;
        UpdatedAt = approval.DecidedAt;
    }
}
