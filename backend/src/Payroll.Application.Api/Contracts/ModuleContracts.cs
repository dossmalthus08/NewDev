using System.ComponentModel.DataAnnotations;

namespace Payroll.Application.Api.Contracts;

public sealed record ModuleResponse(
    Guid Id,
    string Key,
    string Name,
    string Description,
    int SortOrder);

public sealed record ModuleRecordResponse(
    Guid Id,
    Guid ModuleId,
    string Title,
    string? Description,
    string JsonData,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record SaveModuleRecordRequest(
    [property: Required, MaxLength(150)] string Title,
    [property: MaxLength(1000)] string? Description,
    [property: Required, MaxLength(8000)] string JsonData);
