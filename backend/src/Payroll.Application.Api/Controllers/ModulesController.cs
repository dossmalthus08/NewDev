using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Payroll.Application.Api.Contracts;
using Payroll.Application.Api.Data;
using Payroll.Application.Api.Models;

namespace Payroll.Application.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ModulesController(PayrollDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyCollection<ModuleResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var modules = await dbContext.Modules
            .AsNoTracking()
            .OrderBy(x => x.SortOrder)
            .ThenBy(x => x.Name)
            .Select(x => new ModuleResponse(x.Id, x.Key, x.Name, x.Description, x.SortOrder))
            .ToListAsync(cancellationToken);

        return Ok(modules);
    }

    [HttpGet("{moduleId:guid}/records")]
    public async Task<ActionResult<IReadOnlyCollection<ModuleRecordResponse>>> GetRecords(Guid moduleId, CancellationToken cancellationToken)
    {
        var moduleExists = await dbContext.Modules.AnyAsync(x => x.Id == moduleId, cancellationToken);
        if (!moduleExists)
        {
            return NotFound($"Module '{moduleId}' does not exist.");
        }

        var records = await dbContext.ModuleRecords
            .AsNoTracking()
            .Where(x => x.ModuleId == moduleId)
            .OrderByDescending(x => x.UpdatedAtUtc)
            .ThenByDescending(x => x.CreatedAtUtc)
            .Select(x => new ModuleRecordResponse(
                x.Id,
                x.ModuleId,
                x.Title,
                x.JsonData,
                x.CreatedAtUtc,
                x.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        return Ok(records);
    }

    [HttpPost("{moduleId:guid}/records")]
    public async Task<ActionResult<ModuleRecordResponse>> CreateRecord(
        Guid moduleId,
        [FromBody] SaveModuleRecordRequest request,
        CancellationToken cancellationToken)
    {
        var moduleExists = await dbContext.Modules.AnyAsync(x => x.Id == moduleId, cancellationToken);
        if (!moduleExists)
        {
            return NotFound($"Module '{moduleId}' does not exist.");
        }

        var utcNow = DateTime.UtcNow;
        var record = new ModuleRecord
        {
            Id = Guid.NewGuid(),
            ModuleId = moduleId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            JsonData = request.JsonData.Trim(),
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        };

        dbContext.ModuleRecords.Add(record);
        await dbContext.SaveChangesAsync(cancellationToken);

        var response = new ModuleRecordResponse(
            record.Id,
            record.ModuleId,
            record.Title,
            record.Description,
            record.JsonData,
            record.CreatedAtUtc,
            record.UpdatedAtUtc);

        return CreatedAtAction(
            nameof(GetRecords),
            new { moduleId = record.ModuleId },
            response);
    }

    [HttpPut("{moduleId:guid}/records/{recordId:guid}")]
    public async Task<ActionResult<ModuleRecordResponse>> UpdateRecord(
        Guid moduleId,
        Guid recordId,
        [FromBody] SaveModuleRecordRequest request,
        CancellationToken cancellationToken)
    {
        var record = await dbContext.ModuleRecords
            .FirstOrDefaultAsync(x => x.ModuleId == moduleId && x.Id == recordId, cancellationToken);

        if (record is null)
        {
            return NotFound($"Record '{recordId}' does not exist in module '{moduleId}'.");
        }

        record.Title = request.Title.Trim();
        record.Description = request.Description?.Trim();
        record.JsonData = request.JsonData.Trim();
        record.UpdatedAtUtc = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new ModuleRecordResponse(
            record.Id,
            record.ModuleId,
            record.Title,
            record.Description,
            record.JsonData,
            record.CreatedAtUtc,
            record.UpdatedAtUtc));
    }

    [HttpDelete("{moduleId:guid}/records/{recordId:guid}")]
    public async Task<IActionResult> DeleteRecord(Guid moduleId, Guid recordId, CancellationToken cancellationToken)
    {
        var record = await dbContext.ModuleRecords
            .FirstOrDefaultAsync(x => x.ModuleId == moduleId && x.Id == recordId, cancellationToken);

        if (record is null)
        {
            return NotFound($"Record '{recordId}' does not exist in module '{moduleId}'.");
        }

        dbContext.ModuleRecords.Remove(record);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }
}
