using HR.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HR.Infrastructure.Persistence.Configurations;

public sealed class RequestHistoryConfiguration : IEntityTypeConfiguration<RequestHistory>
{
    public void Configure(EntityTypeBuilder<RequestHistory> builder)
    {
        builder.ToTable("request_history");
        builder.HasKey(entry => entry.HistoryId);
        builder.Property(entry => entry.HistoryId).HasColumnName("history_id").HasDefaultValueSql("gen_random_uuid()").ValueGeneratedNever();
        builder.Property(entry => entry.ProfileUpdateRequestId).HasColumnName("profile_update_request_id");
        builder.Property(entry => entry.ActorId).HasColumnName("actor_id");
        builder.Property(entry => entry.FromStatus).HasColumnName("from_status").HasMaxLength(20);
        builder.Property(entry => entry.ToStatus).HasColumnName("to_status").HasMaxLength(20).IsRequired();
        builder.Property(entry => entry.Note).HasColumnName("note").HasMaxLength(1000);
        builder.Property(entry => entry.ChangedAt).HasColumnName("changed_at");
        builder.HasOne<Employee>().WithMany().HasForeignKey(entry => entry.ActorId).OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(entry => new { entry.ProfileUpdateRequestId, entry.ChangedAt });
    }
}
