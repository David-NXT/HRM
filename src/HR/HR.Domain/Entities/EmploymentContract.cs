using HR.Domain.Constants;
using HR.Domain.Rules;
namespace HR.Domain.Entities;

public sealed class EmploymentContract
{
    public Guid ContractId { get; set; } = Guid.NewGuid();
    public Guid EmployeeId { get; set; }
    public string ContractNumber { get; set; } = string.Empty;
    public string ContractType { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    // Ngày hết hạn đã ký được giữ ở EndDate; ngày chấm dứt thực tế được lưu riêng.
    public DateOnly? ActualEndDate { get; set; }
    public string? TerminationReason { get; set; }
    public string Status { get; set; } = ContractStatuses.Active;
    public string? Notes { get; set; }
    public Guid? RenewalOfContractId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public Employee? Employee { get; set; }
    public EmploymentContract? RenewalOfContract { get; set; }
    public EmploymentContract? RenewedByContract { get; set; }

    private DateOnly? EffectiveEnd => Status == ContractStatuses.Terminated ? ActualEndDate ?? EndDate : EndDate;
    private bool HasEffectivePeriod => Status is ContractStatuses.Active or ContractStatuses.Renewed or ContractStatuses.Terminated;

    // Kiểm tra hiệu lực tại ngày tham chiếu, kể cả giai đoạn lịch sử trước khi chấm dứt.
    public bool IsEffective(DateOnly onDate) => HasEffectivePeriod && StartDate <= onDate
        && (EffectiveEnd is null || onDate <= EffectiveEnd);

    // So sánh hai khoảng hiệu lực, bỏ qua hợp đồng đã hủy.
    public bool Overlaps(EmploymentContract other) => other.HasEffectivePeriod && Overlaps(other.StartDate, other.EffectiveEnd);

    // Đối chiếu với khoảng hiệu lực đang được kiểm tra trước khi lưu.
    public bool Overlaps(DateOnly start, DateOnly? end) =>
        HasEffectivePeriod && ContractRules.Overlaps(StartDate, EffectiveEnd, start, end);

    // Gắn hợp đồng kế tiếp và đánh dấu hợp đồng tiền nhiệm đã gia hạn.
    public void Renew(EmploymentContract nextContract)
    {
        if (Status != ContractStatuses.Active || nextContract.ContractId == ContractId
            || nextContract.EmployeeId != EmployeeId || EndDate is null || nextContract.StartDate <= EndDate)
            throw new InvalidOperationException("Hợp đồng kế tiếp không đáp ứng điều kiện gia hạn.");

        nextContract.RenewalOfContractId = ContractId;
        RenewedByContract = nextContract;
        Status = ContractStatuses.Renewed;
    }

    // Ghi ngày chấm dứt thực tế và giữ ngày kết thúc đã ký.
    public void Terminate(DateOnly onDate, string reason)
    {
        if (Status is not (ContractStatuses.Active or ContractStatuses.Renewed) || !IsEffective(onDate))
            throw new InvalidOperationException("Hợp đồng không có hiệu lực vào ngày chấm dứt.");

        ActualEndDate = onDate;
        TerminationReason = reason;
        Status = ContractStatuses.Terminated;
    }
}
