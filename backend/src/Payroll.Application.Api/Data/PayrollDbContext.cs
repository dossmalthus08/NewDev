using Microsoft.EntityFrameworkCore;
using Payroll.Application.Api.Models;

namespace Payroll.Application.Api.Data;

public class PayrollDbContext(DbContextOptions<PayrollDbContext> options) : DbContext(options)
{
    public DbSet<Module> Modules => Set<Module>();
    public DbSet<ModuleRecord> ModuleRecords => Set<ModuleRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Module>(entity =>
        {
            entity.ToTable("Modules");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Key).HasMaxLength(120).IsRequired();
            entity.Property(x => x.Name).HasMaxLength(160).IsRequired();
            entity.Property(x => x.Description).HasMaxLength(400);
            entity.HasIndex(x => x.Key).IsUnique();
        });

        modelBuilder.Entity<ModuleRecord>(entity =>
        {
            entity.ToTable("ModuleRecords");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).HasMaxLength(150).IsRequired();
            entity.Property(x => x.JsonData).HasColumnType("nvarchar(max)").IsRequired();
            entity.Property(x => x.CreatedAtUtc).HasColumnType("datetime2");
            entity.Property(x => x.UpdatedAtUtc).HasColumnType("datetime2");

            entity
                .HasOne(x => x.Module)
                .WithMany(x => x.Records)
                .HasForeignKey(x => x.ModuleId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
