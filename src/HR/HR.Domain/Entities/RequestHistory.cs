namespace HR.Domain.Entities;

public sealed class RequestHistory
{
    public Guid HistoryId { get; set; } = Guid.NewGuid();
    public Guid ProfileUpdateRequestId { get; set; }
    public Guid ActorId { get; set; }
    public string? FromStatus { get; set; }
    public string ToStatus { get; set; } = string.Empty;
    public string? Note { get; set; }
    public DateTime ChangedAt { get; set; }

    // Bản ghi tạo yêu cầu chưa có trạng thái trước đó.
    public bool IsInitialEntry() => FromStatus is null;

    // Đối chiếu bản ghi với định danh của người thực hiện.
    public bool WasPerformedBy(Guid actorId) => ActorId == actorId;
}
