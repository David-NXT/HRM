using HR.Domain.Constants;
namespace HR.Domain.Entities;

public sealed class Department
{
    public Guid DepartmentId { get; set; } = Guid.NewGuid();
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? ParentDepartmentId { get; set; }
    public string Status { get; set; } = OrgStatuses.Active;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public Department? ParentDepartment { get; set; }
    public List<Department> ChildDepartments { get; set; } = [];

    // Sửa tên và mô tả phòng ban, giữ nguyên mã và trạng thái.
    public void UpdateInfo(string name, string? description)
    {
        Name = name;
        Description = description;
    }

    // Gắn phòng ban cấp trên sau khi service đã kiểm tra toàn bộ cây.
    public void ChangeParent(Department? parent)
    {
        var visited = new HashSet<Guid> { DepartmentId };
        for (var ancestor = parent; ancestor is not null; ancestor = ancestor.ParentDepartment)
        {
            if (!visited.Add(ancestor.DepartmentId) || ancestor.ParentDepartmentId == DepartmentId)
                throw new InvalidOperationException("Thay đổi này tạo vòng lặp trong cây phòng ban.");
        }
        ParentDepartment = parent;
        ParentDepartmentId = parent?.DepartmentId;
    }

    // Đánh giá từ các liên kết mà repository đã kiểm tra tại ngày nghiệp vụ.
    public bool CanDeactivate(bool hasActiveReferences) => Status == OrgStatuses.Active && !hasActiveReferences;

    // Ngừng sử dụng phòng ban và giữ lại lịch sử.
    public void Deactivate() => Status = OrgStatuses.Inactive;
}
