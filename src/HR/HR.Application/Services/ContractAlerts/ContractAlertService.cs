using HR.Application.DTOs.ContractAlerts;
using HR.Application.Interfaces.Repositories;
using HR.Application.Interfaces.Services;
using HR.Domain.Constants;
using HR.Domain.Entities;
using HR.Application.Exceptions;
using Microsoft.Extensions.Logging;

namespace HR.Application.Services.ContractAlerts;

public sealed class ContractAlertService(
    IContractAlertRepository repository, TimeProvider clock, ILogger<ContractAlertService> logger) : IContractAlertGenerator
{
    // Quét các hợp đồng đang hoạt động và trả số liệu cho tác nhân kích hoạt.
    public async Task<ContractAlertScanResult> GenerateAlertsAsync(CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var contracts = await repository.ListActiveContractsAsync(cancellationToken);
        return await GenerateForContractsAsync(contracts, cancellationToken);
    }

    public async Task GenerateForContractAsync(EmploymentContract contract, CancellationToken cancellationToken)
    {
        // Only check the saved contract; reuse the daily scan's eligibility and duplicate guards.
        await GenerateForContractsAsync([contract], cancellationToken);
    }

    private async Task<ContractAlertScanResult> GenerateForContractsAsync(
        IReadOnlyList<EmploymentContract> contracts, CancellationToken cancellationToken)
    {
        var now = clock.GetUtcNow().UtcDateTime;
        var today = DateOnly.FromDateTime(now);
        var scanned = 0;
        var created = 0;
        var skipped = 0;
        var failed = 0;
        foreach (var contract in contracts)
        {
            cancellationToken.ThrowIfCancellationRequested();
            scanned++;
            try
            {
                if (contract.Status != ContractStatuses.Active || contract.EndDate is not { } expiryDate)
                {
                    skipped++;
                    continue;
                }
                if (expiryDate <= contract.StartDate)
                {
                    logger.LogWarning("Bỏ qua hợp đồng {ContractId}: ngày kết thúc không hợp lệ.", contract.ContractId);
                    skipped++;
                    continue;
                }
                var alert = new ContractAlert
                {
                    ContractId = contract.ContractId,
                    Contract = contract,
                    ExpiryDate = expiryDate,
                    CreatedAt = now,
                    UpdatedAt = now
                };
                if (!contract.IsEffective(today) || alert.GetDaysRemaining(today) > 30)
                {
                    skipped++;
                    continue;
                }
                if (await repository.AlertExistsAsync(contract.ContractId, expiryDate, cancellationToken))
                {
                    skipped++;
                    continue;
                }
                var inserted = await repository.TryCreateAsync(alert, cancellationToken);
                if (inserted) created++;
                else skipped++; // Another scanner inserted it, or the contract changed meanwhile.
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception exception)
            {
                failed++;
                logger.LogError(exception, "Không tạo được cảnh báo cho hợp đồng {ContractId}; xét lại ở lần chạy sau.", contract.ContractId);
            }
        }
        return new ContractAlertScanResult(today, scanned, created, skipped, failed);
    }

    public async Task<ContractAlertListDto> ListAsync(
        string? status, Guid? employeeId, DateOnly? expiresFrom, DateOnly? expiresTo,
        int page, int pageSize, CancellationToken cancellationToken)
    {
        var normalizedStatus = string.IsNullOrWhiteSpace(status) ? null : NormalizeStatus(status);
        if (page < 1 || pageSize is < 1 or > 100 || ((long)page - 1) * pageSize > int.MaxValue
            || employeeId == Guid.Empty || (expiresFrom.HasValue && expiresTo.HasValue && expiresFrom > expiresTo))
        {
            throw new HrException(400, "ValidationError", "Bộ lọc hoặc phân trang cảnh báo không hợp lệ.");
        }
        var (items, total) = await repository.SearchAsync(normalizedStatus, employeeId, expiresFrom, expiresTo, page, pageSize, cancellationToken);
        return new ContractAlertListDto(items.Select(ToDto).ToArray(), page, pageSize, total);
    }

    public async Task<ContractAlertDto> GetAsync(Guid id, CancellationToken cancellationToken) =>
        ToDto(await GetEntityAsync(id, cancellationToken));

    public async Task<ContractAlertDto> UpdateStatusAsync(Guid id, UpdateContractAlertStatusRequest request, CancellationToken cancellationToken)
    {
        var status = NormalizeStatus(request.Status);
        var alert = await GetEntityAsync(id, cancellationToken);
        if (request.ExpectedVersion != alert.Version)
        {
            throw new HrException(409, "ContractAlertChanged", "Cảnh báo đã thay đổi. Tải lại dữ liệu và thử lại.");
        }
        if (alert.Status != status)
        {
            var now = clock.GetUtcNow().UtcDateTime;
            if (status == ContractAlertStatuses.Viewed) alert.MarkViewed(now);
            else if (status == ContractAlertStatuses.InProgress) alert.StartProcessing(now);
            else
            {
                alert.Status = ContractAlertStatuses.New;
                alert.UpdatedAt = now;
            }
            await repository.SaveChangesAsync(cancellationToken);
        }
        return ToDto(alert);
    }

    private async Task<ContractAlert> GetEntityAsync(Guid id, CancellationToken cancellationToken) =>
        await repository.GetAsync(id, cancellationToken)
        ?? throw new HrException(404, "ContractAlertNotFound", "Không tìm thấy cảnh báo hợp đồng.");

    private static string NormalizeStatus(string? value)
    {
        var status = (value ?? string.Empty).Trim().ToUpperInvariant();
        if (status == "IN_PROGRESS") status = ContractAlertStatuses.InProgress;
        if (status is not (ContractAlertStatuses.New or ContractAlertStatuses.Viewed or ContractAlertStatuses.InProgress))
        {
            throw new HrException(400, "ValidationError", "Trạng thái cảnh báo phải là NEW, VIEWED hoặc PROCESSING.");
        }
        return status;
    }

    private ContractAlertDto ToDto(ContractAlert alert)
    {
        var contract = alert.Contract ?? throw new HrException(500, "InvalidContractAlert", "Cảnh báo thiếu dữ liệu hợp đồng.");
        var employee = contract.Employee ?? throw new HrException(500, "InvalidContractAlert", "Cảnh báo thiếu dữ liệu nhân viên.");
        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);
        return new ContractAlertDto(alert.ContractAlertId, contract.ContractId,
            employee.EmployeeId, employee.EmployeeCode, employee.FullName, employee.Status,
            contract.ContractNumber, contract.ContractType, contract.Status, contract.StartDate, contract.EndDate,
            alert.ExpiryDate, alert.GetDaysRemaining(today),
            contract.Status == ContractStatuses.Active && contract.EndDate == alert.ExpiryDate,
            alert.Status, alert.Version, alert.CreatedAt, alert.UpdatedAt, alert.IsActionable(today));
    }
}
