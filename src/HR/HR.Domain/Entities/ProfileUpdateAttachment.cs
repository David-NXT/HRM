namespace HR.Domain.Entities;

public sealed class ProfileUpdateAttachment
{
    public Guid ProfileUpdateAttachmentId { get; set; } = Guid.NewGuid();
    public Guid ProfileUpdateRequestId { get; set; }
    public string StorageKey { get; set; } = string.Empty;
    public string OriginalFileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long Length { get; set; }
    public DateTime UploadedAt { get; set; }

    public ProfileUpdateRequest? Request { get; set; }

    // Đối chiếu loại tệp đã xác định với danh sách được phép.
    public bool HasAllowedType(IEnumerable<string> allowedTypes) =>
        allowedTypes.Contains(ContentType, StringComparer.OrdinalIgnoreCase);

    // Kiểm tra giới hạn dung lượng của tệp đính kèm.
    public bool IsWithinSizeLimit(long maxBytes) => Length > 0 && Length <= maxBytes;
}
