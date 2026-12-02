using HR.Domain.Constants;
namespace HR.Domain.Entities;

public sealed class ContractAlert
{
    public Guid ContractAlertId { get; set; } = Guid.NewGuid();
    public Guid ContractId { get; set; }
    public DateOnly ExpiryDate { get; set; }
    public string Status { get; set; } = ContractAlertStatuses.New;
    public int Version { get; set; } = 1;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public EmploymentContract? Contract { get; set; }

    // Đánh dấu HR đã xem cảnh báo.
    public void MarkViewed(DateTime? now = null)
    {
        Status = ContractAlertStatuses.Viewed;
        UpdatedAt = now ?? DateTime.UtcNow;
    }

    // Đánh dấu HR đã bắt đầu xử lý.
    public void StartProcessing(DateTime? now = null)
    {
        Status = ContractAlertStatuses.InProgress;
        UpdatedAt = now ?? DateTime.UtcNow;
    }

    // Tính số ngày tới hạn đã chụp khi tạo cảnh báo.
    public int GetDaysRemaining(DateOnly onDate) => ExpiryDate.DayNumber - onDate.DayNumber;

    // Cảnh báo có thể xử lý nếu kỳ hạn còn áp dụng và chưa hết ngày.
    public bool IsActionable(DateOnly onDate) => GetDaysRemaining(onDate) >= 0
        && Contract?.Status == ContractStatuses.Active && Contract.EndDate == ExpiryDate
        && Contract.IsEffective(onDate);
}
