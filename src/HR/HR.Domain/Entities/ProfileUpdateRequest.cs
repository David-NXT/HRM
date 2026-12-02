using HR.Domain.Constants;
namespace HR.Domain.Entities;

public sealed class ProfileUpdateRequest
{
    public Guid ProfileUpdateRequestId { get; set; } = Guid.NewGuid();
    public Guid EmployeeId { get; set; }
    public string ChangesJson { get; set; } = string.Empty;
    public string Status { get; set; } = ProfileUpdateStatuses.Draft;
    public int Version { get; set; } = 1;
    // Phiên bản hồ sơ mà nhân viên đã đọc khi soạn yêu cầu; null dành cho dữ liệu cũ cần gửi lại.
    public int? BaseEmployeeVersion { get; set; }
    public string? ReviewReason { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public Guid? ProcessorId { get; private set; }

    public Employee? Employee { get; set; }
    public List<ProfileUpdateAttachment> Attachments { get; set; } = [];
    public List<ProfileUpdateItem> Items { get; set; } = [];
    public List<RequestHistory> History { get; set; } = [];

    // Lưu mốc đầu tiên trong lịch sử yêu cầu.
    public void RecordCreation() => RecordTransition(EmployeeId, null, DateTime.UtcNow);

    // Gửi nháp hoặc yêu cầu bổ sung vào hàng đợi duyệt.
    public void Submit()
    {
        if (Status is not (ProfileUpdateStatuses.Draft or ProfileUpdateStatuses.NeedInfo))
            throw new InvalidOperationException("Yêu cầu không còn có thể gửi.");

        var previousStatus = Status;
        Status = ProfileUpdateStatuses.Pending;
        SubmittedAt = DateTime.UtcNow;
        ReviewedAt = null;
        ProcessorId = null;
        ReviewReason = null;
        RecordTransition(EmployeeId, previousStatus, SubmittedAt.Value);
    }

    // Hủy bản nháp hoặc yêu cầu đang chờ duyệt.
    public void Cancel()
    {
        if (Status is not (ProfileUpdateStatuses.Draft or ProfileUpdateStatuses.Pending))
            throw new InvalidOperationException("Yêu cầu không còn có thể hủy.");

        var previousStatus = Status;
        Status = ProfileUpdateStatuses.Cancelled;
        RecordTransition(EmployeeId, previousStatus, DateTime.UtcNow);
    }

    // Ghi nhận người duyệt và trạng thái chấp thuận.
    public void Approve(Guid processorId, string? note = null) =>
        Review(processorId, ProfileUpdateStatuses.Approved, note);

    // Ghi nhận người từ chối và lý do.
    public void Reject(Guid processorId, string reason) =>
        Review(processorId, ProfileUpdateStatuses.Rejected, reason);

    // Trả yêu cầu về cho nhân viên bổ sung.
    public void RequestMoreInfo(Guid processorId, string note) =>
        Review(processorId, ProfileUpdateStatuses.NeedInfo, note);

    private void Review(Guid processorId, string status, string? note)
    {
        if (Status != ProfileUpdateStatuses.Pending || processorId == Guid.Empty)
            throw new InvalidOperationException("Cần yêu cầu đang chờ và người xử lý hợp lệ.");
        if (status != ProfileUpdateStatuses.Approved && string.IsNullOrWhiteSpace(note))
            throw new ArgumentException("Cần ghi lý do xử lý.", nameof(note));

        Status = status;
        ProcessorId = processorId;
        ReviewReason = note;
        ReviewedAt = DateTime.UtcNow;
        RecordTransition(processorId, ProfileUpdateStatuses.Pending, ReviewedAt.Value, note);
    }

    private void RecordTransition(Guid actorId, string? previousStatus, DateTime now, string? note = null)
    {
        UpdatedAt = now;
        History.Add(new RequestHistory
        {
            ProfileUpdateRequestId = ProfileUpdateRequestId,
            ActorId = actorId,
            FromStatus = previousStatus,
            ToStatus = Status,
            Note = note,
            ChangedAt = now
        });
    }
}
