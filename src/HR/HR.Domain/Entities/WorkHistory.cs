using HR.Domain.Rules;

namespace HR.Domain.Entities;

public sealed class WorkHistory
{
    public Guid WorkHistoryId { get; set; } = Guid.NewGuid();
    public Guid EmployeeId { get; set; }
    public Guid DepartmentId { get; set; }
    public Guid PositionId { get; set; }
    public bool IsDirector { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }

    public Employee? Employee { get; set; }
    public Department? Department { get; set; }
    public Position? Position { get; set; }

    // Đóng giai đoạn công tác tại ngày cuối có hiệu lực.
    public void Close(DateOnly endDate)
    {
        if (endDate < StartDate)
            throw new ArgumentOutOfRangeException(nameof(endDate), "Ngày kết thúc không thể trước ngày bắt đầu.");
        EndDate = endDate;
    }

    // Kiểm tra hiệu lực, tính cả ngày bắt đầu và kết thúc.
    public bool IsEffective(DateOnly onDate) => StartDate <= onDate && (EndDate is null || onDate <= EndDate);

    // So sánh khoảng thời gian với một giai đoạn công tác khác.
    public bool Overlaps(WorkHistory other) => ContractRules.Overlaps(StartDate, EndDate, other.StartDate, other.EndDate);
}
