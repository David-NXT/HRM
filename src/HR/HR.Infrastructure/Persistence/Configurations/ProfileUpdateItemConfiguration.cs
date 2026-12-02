using HR.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HR.Infrastructure.Persistence.Configurations;

public sealed class ProfileUpdateItemConfiguration : IEntityTypeConfiguration<ProfileUpdateItem>
{
    public void Configure(EntityTypeBuilder<ProfileUpdateItem> builder)
    {
        builder.ToTable("profile_update_item");
        builder.HasKey(item => item.ItemId);
        builder.Property(item => item.ItemId).HasColumnName("item_id").HasDefaultValueSql("gen_random_uuid()").ValueGeneratedNever();
        builder.Property(item => item.ProfileUpdateRequestId).HasColumnName("profile_update_request_id");
        builder.Property(item => item.FieldName).HasColumnName("field_name").HasMaxLength(40).IsRequired();
        builder.Property(item => item.OldValue).HasColumnName("old_value").HasMaxLength(500);
        builder.Property(item => item.NewValue).HasColumnName("new_value").HasMaxLength(500);
        builder.HasIndex(item => new { item.ProfileUpdateRequestId, item.FieldName }).IsUnique();
    }
}
