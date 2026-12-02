using HR.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HR.Infrastructure.Persistence.Configurations;

public sealed class HrProcessConfiguration : IEntityTypeConfiguration<HrProcess>
{
    public void Configure(EntityTypeBuilder<HrProcess> builder)
    {
        builder.ToTable("hr_process", table => table.HasCheckConstraint("CK_hr_process_type",
            "(process_type = 'ONBOARDING' AND offboarding_record_id IS NULL) OR " +
            "(process_type = 'OFFBOARDING' AND offboarding_record_id IS NOT NULL AND employee_id IS NOT NULL)"));
        builder.HasKey(process => process.ProcessId);
        builder.Property(process => process.ProcessId).HasColumnName("process_id").HasDefaultValueSql("gen_random_uuid()").ValueGeneratedNever();
        builder.Property(process => process.ProcessType).HasColumnName("process_type").HasMaxLength(20).IsRequired();
        builder.Property(process => process.Status).HasColumnName("status").HasMaxLength(20).IsRequired();
        builder.Property(process => process.EmployeeId).HasColumnName("employee_id");
        builder.Property(process => process.OffboardingRecordId).HasColumnName("offboarding_record_id");
        builder.Property(process => process.StartDate).HasColumnName("start_date");
        builder.Property(process => process.DepartmentId).HasColumnName("department_id");
        builder.Property(process => process.PositionId).HasColumnName("position_id");
        builder.Property(process => process.DraftEmployeeJson).HasColumnName("draft_employee_json").HasColumnType("jsonb");
        builder.Property(process => process.Notes).HasColumnName("notes").HasMaxLength(1000);
        builder.Property(process => process.RequireManagerApproval).HasColumnName("require_manager_approval");
        builder.Property(process => process.ApprovalRound).HasColumnName("approval_round");
        builder.Property(process => process.CreatedAt).HasColumnName("created_at");
        builder.Property(process => process.UpdatedAt).HasColumnName("updated_at");
        builder.Property(process => process.CompletedAt).HasColumnName("completed_at");
        builder.Property(process => process.Version).HasColumnName("version").HasDefaultValue(1).IsConcurrencyToken();
        builder.HasIndex(process => new { process.Status, process.CreatedAt });
        builder.HasOne(process => process.Employee).WithMany().HasForeignKey(process => process.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(process => process.Offboarding).WithOne(record => record.Process)
            .HasForeignKey<HrProcess>(process => process.OffboardingRecordId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Department>().WithMany().HasForeignKey(process => process.DepartmentId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Position>().WithMany().HasForeignKey(process => process.PositionId).OnDelete(DeleteBehavior.Restrict);
        builder.HasMany(process => process.Checklist).WithOne().HasForeignKey(item => item.ProcessId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasMany(process => process.Approvals).WithOne().HasForeignKey(approval => approval.ProcessId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
