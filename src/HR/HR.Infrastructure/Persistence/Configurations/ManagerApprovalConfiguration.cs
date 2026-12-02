using HR.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HR.Infrastructure.Persistence.Configurations;

public sealed class ManagerApprovalConfiguration : IEntityTypeConfiguration<ManagerApproval>
{
    public void Configure(EntityTypeBuilder<ManagerApproval> builder)
    {
        builder.ToTable("manager_approval");
        builder.HasKey(approval => approval.ApprovalId);
        builder.Property(approval => approval.ApprovalId).HasColumnName("approval_id").HasDefaultValueSql("gen_random_uuid()").ValueGeneratedNever();
        builder.Property(approval => approval.ProcessId).HasColumnName("process_id");
        builder.Property(approval => approval.ManagerId).HasColumnName("manager_id");
        builder.Property(approval => approval.Round).HasColumnName("round");
        builder.Property(approval => approval.Decision).HasColumnName("decision").HasMaxLength(20).IsRequired();
        builder.Property(approval => approval.Comment).HasColumnName("comment").HasMaxLength(1000);
        builder.Property(approval => approval.DecidedAt).HasColumnName("decided_at");
        builder.HasIndex(approval => new { approval.ProcessId, approval.Round }).IsUnique();
        builder.HasOne<Employee>().WithMany().HasForeignKey(approval => approval.ManagerId).OnDelete(DeleteBehavior.Restrict);
    }
}
