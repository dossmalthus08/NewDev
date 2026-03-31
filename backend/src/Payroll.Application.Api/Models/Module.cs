namespace Payroll.Application.Api.Models;

public class Module
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Key { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public int SortOrder { get; set; }

    public ICollection<ModuleRecord> Records { get; set; } = new List<ModuleRecord>();
}
