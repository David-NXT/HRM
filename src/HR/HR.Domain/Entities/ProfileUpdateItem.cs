namespace HR.Domain.Entities;

public sealed class ProfileUpdateItem
{
    public Guid ItemId { get; set; } = Guid.NewGuid();
    public Guid ProfileUpdateRequestId { get; set; }
    public string FieldName { get; set; } = string.Empty;
    public string? OldValue { get; set; }
    public string? NewValue { get; private set; }

    // Cập nhật giá trị đề nghị của một trường trong bản nháp.
    public void ChangeNewValue(string? value) => NewValue = value;

    // Chỉ cho phép đề xuất các trường thông tin cá nhân.
    public bool IsAllowedField() => FieldName is nameof(Employee.FullName) or nameof(Employee.DateOfBirth)
        or nameof(Employee.Gender) or nameof(Employee.Email) or nameof(Employee.Phone)
        or nameof(Employee.CitizenId) or nameof(Employee.Address);

    // Xác định giá trị đề nghị khác thông tin gốc hay không.
    public bool HasChanged() => !string.Equals(OldValue, NewValue, StringComparison.Ordinal);
}
