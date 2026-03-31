using Payroll.Application.Api.Models;

namespace Payroll.Application.Api.Data;

public static class PayrollSeedData
{
    private static readonly string[] DefaultModules =
    [
        "User Creation",
        "User Type",
        "Roles",
        "User Roles",
        "Menus",
        "Role Menu Access",
        "Salary Components",
        "Pay Schedule",
        "Organzation Units Type",
        "Organzation Units",
        "Tax Components",
        "Tax slab",
        "Other Slab",
        "Report Builder",
        "Interrface Mapping",
        "Shift Master",
        "LeaveType",
        "Employee",
        "Employee Organization",
        "Bank Info",
        "Salary Structure Details",
        "Lop Summary",
        "Loan",
        "Reimbursesment",
        "Interrface Data Download",
        "ReportingRelationship",
        "EmployeeShift",
        "Attendance",
        "Leave Balance",
        "Leave Request",
        "Processed Value",
        "Report Builder Output"
    ];

    public static Task EnsureSeededAsync(PayrollDbContext context)
    {
        if (context.Modules.Any())
        {
            return Task.CompletedTask;
        }

        var modules = DefaultModules
            .Select((name, idx) => new Module
            {
                Key = ToKey(name),
                Name = name,
                Description = $"Configuration and transactions for {name}",
                SortOrder = idx + 1
            })
            .ToList();

        context.Modules.AddRange(modules);
        context.SaveChanges();

        var firstModule = modules.First();
        context.ModuleRecords.Add(new ModuleRecord
        {
            ModuleId = firstModule.Id,
            Title = "Administrator",
            JsonData = """
                       {
                         "email": "admin@company.com",
                         "isActive": true
                       }
                       """
        });
        context.SaveChanges();

        return Task.CompletedTask;
    }

    private static string ToKey(string input)
    {
        var chars = input
            .Where(char.IsLetterOrDigit)
            .Select(char.ToLowerInvariant)
            .ToArray();

        return chars.Length == 0
            ? Guid.NewGuid().ToString("N")[..8]
            : new string(chars);
    }
}
