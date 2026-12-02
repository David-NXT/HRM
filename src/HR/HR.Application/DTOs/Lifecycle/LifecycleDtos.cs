using HR.Application.DTOs.Employees;
using HR.Application.DTOs.Organization;
using HR.Domain.Entities;
namespace HR.Application.DTOs.Lifecycle;

public sealed record LifecycleOptionsDto(
    IReadOnlyList<DepartmentDto> Departments,
    IReadOnlyList<PositionDto> Positions);

public sealed record StartOnboardingRequest(
    CreateEmployeeRequest Employee,
    DateOnly StartDate,
    Guid DepartmentId,
    Guid PositionId,
    string? Notes);

public sealed record OnboardingResultDto(
    Guid EmployeeId,
    string EmployeeCode,
    string Status,
    Guid WorkHistoryId,
    DateOnly StartDate,
    Guid DepartmentId,
    Guid PositionId,
    string EmploymentType);

public sealed record CreateOffboardingChecklistItem(string Title, bool IsRequired);

public sealed record StartOffboardingRequest(
    Guid EmployeeId,
    DateOnly LastWorkingDate,
    string? Notes,
    IReadOnlyList<CreateOffboardingChecklistItem> Checklist,
    bool RequireManagerApproval = false);

public sealed record UpdateOffboardingRequest(DateOnly LastWorkingDate, string? Notes, int ExpectedVersion);

public sealed record UpdateOffboardingChecklistRequest(bool IsCompleted, string? CompletionNote, int ExpectedVersion);

public sealed record CompleteOffboardingRequest(int ExpectedVersion);

public sealed record StartOnboardingProcessRequest(StartOnboardingRequest Data,
    bool RequireManagerApproval, IReadOnlyList<CreateOffboardingChecklistItem>? Checklist);

public sealed record UpdateOnboardingProcessRequest(StartOnboardingRequest Data, int ExpectedVersion);

public sealed record ProcessVersionRequest(int ExpectedVersion);

public sealed record ManagerReviewRequest(string Decision, string? Comment, int ExpectedVersion);

public sealed record ProcessChecklistItemDto(Guid ItemId, string Title, bool IsRequired, bool IsCompleted,
    string? CompletionNote, DateTime? CompletedAt);

public sealed record ManagerApprovalDto(Guid ManagerId, string Decision, string? Comment, DateTime DecidedAt, int Round);

public sealed record HrProcessDto(Guid ProcessId, string ProcessType, string Status, int Version,
    Guid? EmployeeId, Guid? OffboardingRecordId, string EmployeeCode, string EmployeeName,
    bool RequireManagerApproval, bool ManagerApproved, bool CanComplete, DateTime CreatedAt,
    DateTime? CompletedAt, StartOnboardingRequest? Draft, IReadOnlyList<ProcessChecklistItemDto> Checklist,
    IReadOnlyList<ManagerApprovalDto> Approvals);

public sealed record ManagerProcessDto(Guid ProcessId, string ProcessType, int Version,
    string EmployeeCode, string EmployeeName, DateOnly? EffectiveDate, string? Notes);

public sealed record OffboardingChecklistItemDto(
    Guid OffboardingChecklistItemId,
    string Title,
    bool IsRequired,
    bool IsCompleted,
    string? CompletionNote,
    DateTime? CompletedAt);

public sealed record OffboardingDto(
    Guid OffboardingRecordId,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeStatus,
    DateOnly LastWorkingDate,
    string Status,
    string? Notes,
    int Version,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    DateTime? CompletedAt,
    IReadOnlyList<OffboardingChecklistItemDto> Checklist,
    Guid? ProcessId = null,
    int? ProcessVersion = null,
    string? ProcessStatus = null,
    bool RequireManagerApproval = false,
    bool ManagerApproved = false,
    ManagerApprovalDto? LatestApproval = null);
