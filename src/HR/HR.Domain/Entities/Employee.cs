using HR.Domain.Constants;

namespace HR.Domain.Entities;

public abstract class Employee
{
    protected Employee(string employmentType) => EmploymentType = employmentType;

    public string EmploymentType { get; private set; }

    // One identifier is used in HR and by other services.
    public Guid EmployeeId { get; set; } = Guid.NewGuid();

    public string EmployeeCode { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public DateOnly DateOfBirth { get; set; }

    public string Gender { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string CitizenId { get; set; } = string.Empty;

    public string? Address { get; set; }

    public Guid? DepartmentId { get; set; }

    public Guid? PositionId { get; set; }

    public string Status { get; set; } = EmployeeStatuses.Active;

    public int Version { get; set; } = 1;

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public Department? Department { get; set; }

    public Position? Position { get; set; }

    // Cập nhật thông tin định danh đã được kiểm tra, giữ nguyên mã nhân viên.
    public void UpdateIdentity(string name, DateOnly birthDate, string gender)
    {
        FullName = name;
        DateOfBirth = birthDate;
        Gender = gender;
    }

    // Thay đổi thông tin liên lạc của hồ sơ.
    public void UpdateContactInfo(string email, string phone, string? address)
    {
        Email = email;
        Phone = phone;
        Address = address;
    }

    // Lưu số giấy tờ định danh đã được kiểm tra.
    public void ChangeNationalId(string nationalId) => CitizenId = nationalId;

    // Khóa hồ sơ đang sử dụng, giữ nguyên hồ sơ đã nghỉ.
    public void Lock()
    {
        if (Status == EmployeeStatuses.Resigned)
            throw new InvalidOperationException("Không thể khóa hồ sơ đã nghỉ việc.");
        Status = EmployeeStatuses.Locked;
    }

    // Chuyển trạng thái khi HR hoàn tất quy trình nghỉ việc.
    public void MarkResigned() => Status = EmployeeStatuses.Resigned;
}
