namespace HR.Domain.Entities;

public sealed class ManagerApproval
{
    public const string Approved = "APPROVED";
    public const string Rejected = "REJECTED";
    public const string NeedMoreInfo = "NEED_MORE_INFO";

    public Guid ApprovalId { get; set; } = Guid.NewGuid();
    public Guid ProcessId { get; set; }
    public Guid ManagerId { get; set; }
    public int Round { get; set; }
    public string Decision { get; set; } = string.Empty;
    public string? Comment { get; set; }
    public DateTime DecidedAt { get; set; }

    // Chấp thuận của Manager cho vòng xác nhận này.
    public bool IsApproved() => Decision == Approved;

    // Quyết định yêu cầu HR bổ sung thông tin trước khi gửi lại.
    public bool RequiresMoreInfo() => Decision == NeedMoreInfo;
}
