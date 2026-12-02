namespace HR.Domain.Entities;

public sealed class ProcessChecklistItem
{
    public Guid ItemId { get; set; } = Guid.NewGuid();
    public Guid ProcessId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsRequired { get; set; }
    public bool IsCompleted { get; private set; }
    public DateTime? CompletedAt { get; private set; }
    public string? CompletionNote { get; set; }

    // Đánh dấu hạng mục tiếp nhận đã hoàn thành.
    public void MarkCompleted(DateTime? now = null)
    {
        IsCompleted = true;
        CompletedAt ??= now ?? DateTime.UtcNow;
    }

    // Xóa thời điểm hoàn thành để xử lý lại hạng mục.
    public void Reopen()
    {
        IsCompleted = false;
        CompletedAt = null;
    }
}
