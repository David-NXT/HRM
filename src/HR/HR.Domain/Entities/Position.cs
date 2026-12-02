using HR.Domain.Constants;
namespace HR.Domain.Entities;

public sealed class Position
{
    public Guid PositionId { get; set; } = Guid.NewGuid();
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? SeniorityLevel { get; set; }
    public string Status { get; set; } = OrgStatuses.Active;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Sửa nội dung chức vụ, giữ nguyên mã và trạng thái.
    public void UpdateInfo(string name, string? description)
    {
        Name = name;
        Description = description;
    }

    // Đánh giá chức vụ theo các liên kết đang dùng tại ngày nghiệp vụ.
    public bool CanDeactivate(bool hasActiveReferences) =>
        Status == OrgStatuses.Active && Code != PositionCodes.DefaultStaff && !hasActiveReferences;

    // Ngừng sử dụng chức vụ và giữ lại các tham chiếu lịch sử.
    public void Deactivate() => Status = OrgStatuses.Inactive;
}
