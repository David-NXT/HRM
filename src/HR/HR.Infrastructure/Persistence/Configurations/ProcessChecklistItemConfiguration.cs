using HR.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HR.Infrastructure.Persistence.Configurations;

public sealed class ProcessChecklistItemConfiguration : IEntityTypeConfiguration<ProcessChecklistItem>
{
    public void Configure(EntityTypeBuilder<ProcessChecklistItem> builder)
    {
        builder.ToTable("process_checklist_item");
        builder.HasKey(item => item.ItemId);
        builder.Property(item => item.ItemId).HasColumnName("item_id").HasDefaultValueSql("gen_random_uuid()").ValueGeneratedNever();
        builder.Property(item => item.ProcessId).HasColumnName("process_id");
        builder.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
        builder.Property(item => item.SortOrder).HasColumnName("sort_order");
        builder.Property(item => item.IsRequired).HasColumnName("is_required");
        builder.Property(item => item.IsCompleted).HasColumnName("is_completed");
        builder.Property(item => item.CompletedAt).HasColumnName("completed_at");
        builder.Property(item => item.CompletionNote).HasColumnName("completion_note").HasMaxLength(1000);
        builder.HasIndex(item => new { item.ProcessId, item.SortOrder }).IsUnique();
    }
}
