import { state, $, $$, escapeHtml, formatMoney, formatNumber, formatDate, statusText, statusBadge, employeeCode, employeeName, employeeCell, toast, runAction, downloadFile } from "../common.js";
import { payrollApi, attendanceApi, postJson } from "../api.js";
import { renderApprovals } from "./approvals.js";

// Cập nhật các danh sách kỳ lương và giữ lựa chọn hiện tại nếu còn hợp lệ.
function updatePeriodOptions() {
  const options = state.periods.map(period =>
    `<option value="${escapeHtml(period.payrollPeriodID)}">Tháng ${String(period.month).padStart(2, "0")}/${period.year} · ${escapeHtml(statusText(period.status))}</option>`
  ).join("");
  $$(".period-select").forEach(select => {
    const current = state.periodId;
    select.innerHTML = options || '<option value="">Chưa có kỳ lương</option>';
    select.value = current;
    if (!select.value && state.periods.length) select.value = state.periods[0].payrollPeriodID;
  });
  if (!state.periodId && state.periods.length) state.periodId = state.periods[0].payrollPeriodID;
  $$(".period-select").forEach(select => { select.value = state.periodId; });
}

// Tải danh sách kỳ lương và đồng bộ lựa chọn đang dùng.
async function loadPeriods() {
  state.periods = await payrollApi("api/payroll-periods");
  if (state.periodId && !state.periods.some(period => period.payrollPeriodID === state.periodId)) state.periodId = "";
  updatePeriodOptions();
}

// Tải bảng lương của kỳ đã chọn rồi cập nhật các bảng liên quan.
async function loadPayrolls() {
  if (!state.periodId) {
    state.payrolls = [];
    state.selectedApprovalIds.clear();
    renderPayrollTable();
    renderApprovals();
    updateEmployeeOptions();
    return;
  }
  state.payrolls = await payrollApi(`api/payrolls/periods/${encodeURIComponent(state.periodId)}`);
  state.selectedApprovalIds = new Set([...state.selectedApprovalIds].filter(id => state.payrolls.some(payroll => payroll.payrollID === id)));
  renderPayrollTable();
  renderApprovals();
  updateEmployeeOptions();
}

// Hiển thị bảng lương và các chỉ số tổng quan của kỳ.
function renderPayrollTable() {
  const selectedPeriod = state.periods.find(period => period.payrollPeriodID === state.periodId);
  $("#payroll-period-caption").textContent = selectedPeriod
    ? `Kỳ lương tháng ${String(selectedPeriod.month).padStart(2, "0")}/${selectedPeriod.year} · ${state.payrolls.length} nhân viên`
    : "Chưa có kỳ lương.";
  const query = $("#payroll-search").value.trim().toLocaleLowerCase("vi");
  const rows = state.payrolls.filter(payroll =>
    `${employeeCode(payroll)} ${employeeName(payroll)}`.toLocaleLowerCase("vi").includes(query));
  $("#payroll-rows").innerHTML = rows.length ? rows.map(payroll => `
    <tr>
      <td>${employeeCell(payroll)}</td>
      <td class="amount">${formatMoney(payroll.baseSalary)}</td>
      <td class="amount">${formatNumber(payroll.workingDays)} / ${formatNumber(payroll.standardWorkingDay)}</td>
      <td class="amount">${formatMoney(payroll.totalProjectAllowance)}</td>
      <td class="amount">${formatMoney(payroll.totalAllowance)}</td>
      <td class="amount">${formatMoney(payroll.totalPayCut)}</td>
      <td class="amount">${formatMoney(payroll.grossSalary)}</td>
      <td class="amount"><strong>${formatMoney(payroll.netSalary)}</strong></td>
      <td>${statusBadge(payroll.status)}</td>
      <td>${escapeHtml(formatDate(payroll.calculatedAt))}</td>
    </tr>`).join("") : '<tr><td class="empty" colspan="10">Không có dữ liệu bảng lương cho kỳ này.</td></tr>';

  $("#metric-net").textContent = formatMoney(state.payrolls.reduce((sum, payroll) => sum + Number(payroll.netSalary || 0), 0));
  $("#metric-count").textContent = String(state.payrolls.length);
  $("#metric-allowance").textContent = formatMoney(state.payrolls.reduce((sum, payroll) => sum + Number(payroll.totalAllowance || 0), 0));
  $("#metric-paycut").textContent = formatMoney(state.payrolls.reduce((sum, payroll) => sum + Number(payroll.totalPayCut || 0), 0));
}



// Đồng bộ danh sách nhân viên cho điều chỉnh, phiếu lương và thống kê.
function updateEmployeeOptions() {
  const options = state.payrolls.map(payroll =>
    `<option value="${escapeHtml(payroll.payrollID)}">${escapeHtml(employeeCode(payroll))} — ${escapeHtml(employeeName(payroll))} (${escapeHtml(statusText(payroll.status))})</option>`
  ).join("");
  ["#adjustment-employee", "#payslip-employee"].forEach(selector => {
    const select = $(selector);
    const current = selector === "#adjustment-employee" ? state.selectedPayrollId : state.selectedPayslipPayroll?.payrollID;
    select.innerHTML = options || '<option value="">Không có nhân viên trong kỳ</option>';
    select.value = current || "";
    if (!select.value && state.payrolls.length) select.selectedIndex = 0;
  });
  state.selectedPayrollId = $("#adjustment-employee").value;

  const statisticsEmployeeOptions = [...new Map(state.payrolls
    .filter(payroll => payroll.employeeID)
    .map(payroll => [payroll.employeeID, payroll]))
    .values()].map(payroll =>
      `<option value="${escapeHtml(payroll.employeeID)}">${escapeHtml(employeeCode(payroll))} — ${escapeHtml(employeeName(payroll))}</option>`
    ).join("");
  const statisticsEmployee = $("#statistics-employee");
  if (statisticsEmployee) {
    statisticsEmployee.innerHTML =
      (statisticsEmployeeOptions || '<option value="">Không có nhân viên trong kỳ</option>');
    if (state.statisticsEmployeeID && [...statisticsEmployee.options].some(option =>
      option.value === state.statisticsEmployeeID)) {
      statisticsEmployee.value = state.statisticsEmployeeID;
    } else if (statisticsEmployeeOptions) {
      statisticsEmployee.selectedIndex = 0;
      state.statisticsEmployeeID = statisticsEmployee.value;
    } else {
      state.statisticsEmployeeID = "";
    }
  }
}



// Tải hết danh bạ Attendance theo trang và loại nhân viên trùng.
async function loadEmployeesForPayrollCreation() {
  const employees = [];
  let page = 1;
  let total = Number.POSITIVE_INFINITY;
  while (employees.length < total) {
    const result = await attendanceApi(`api/employees?page=${page}&pageSize=100`);
    const items = Array.isArray(result?.items) ? result.items : [];
    total = Number(result?.total ?? items.length);
    employees.push(...items);
    if (!items.length || employees.length >= total) break;
    page++;
  }
  return [...new Map(employees.map(employee => [employee.employeeId, employee])).values()];
}

// Xác nhận và chạy thao tác áp dụng cho kỳ lương đang chọn.
async function runPeriodOperation(button, label, action) {
  if (!state.periodId) {
    toast("Vui lòng mở hoặc chọn kỳ lương trước.", "error");
    return;
  }
  if (!window.confirm(`${label} cho kỳ lương đang chọn?`)) return;
  await runAction(button, async () => {
    const result = await action();
    toast(result || `${label} thành công.`, "success");
    await loadPeriods();
    await loadPayrolls();
  });
}

// Tạo bảng lương cho nhân viên lấy từ Attendance.
async function createPayrolls(button) {
  if (!state.periodId) return toast("Vui lòng chọn kỳ lương.", "error");
  if (!window.confirm("Tạo bảng lương cho toàn bộ nhân viên trong danh bạ Attendance?")) return;
  await runAction(button, async () => {
    const employees = await loadEmployeesForPayrollCreation();
    const employeeIDs = employees.map(employee => employee.employeeId).filter(Boolean);
    if (!employeeIDs.length) throw new Error("Không tìm thấy nhân viên trong Attendance API.");
    await payrollApi(`api/payroll-management/periods/${encodeURIComponent(state.periodId)}/payrolls`, postJson({ employeeIDs }));
    toast(`Đã khởi tạo bảng lương cho ${employeeIDs.length} nhân viên.`, "success");
    await loadPayrolls();
  });
}

// Tính các bảng lương nháp hoặc cần tính lại, đồng thời tổng hợp lỗi.
async function calculateAll(button) {
  if (!state.periodId) return toast("Vui lòng chọn kỳ lương.", "error");
  const targets = state.payrolls.filter(payroll => ["draft", "calculated"].includes(String(payroll.status).toLowerCase()));
  if (!targets.length) return toast("Không có bảng lương nháp hoặc cần tính lại trong kỳ này.");
  if (!window.confirm(`Tính lương cho ${targets.length} nhân viên?`)) return;
  await runAction(button, async () => {
    let succeeded = 0;
    const failures = [];
    for (const payroll of targets) {
      try {
        await payrollApi(`api/payroll-calculation/${encodeURIComponent(payroll.payrollID)}/calculate`, { method: "POST" });
        succeeded++;
      } catch (error) { failures.push(`${employeeCode(payroll)}: ${error.message}`); }
    }
    await loadPayrolls();
    toast(`Đã tính lương ${succeeded}/${targets.length}.` + (failures.length ? ` Lỗi: ${failures.slice(0, 3).join(" | ")}` : ""), failures.length ? "error" : "success");
  });
}

// Bao giá trị CSV trong dấu nháy và escape dấu nháy kép.
function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

// Xuất danh sách bảng lương của kỳ hiện tại thành CSV.
function exportPayrolls() {
  if (!state.payrolls.length) return toast("Không có dữ liệu bảng lương để xuất.", "error");
  const headers = ["Mã nhân viên", "Họ tên", "Lương cơ bản", "Công chuẩn", "Công thực tế", "Phụ cấp dự án", "Tổng phụ cấp", "Khấu trừ", "Gross", "Thực lĩnh", "Trạng thái", "Thời điểm tính"];
  const rows = state.payrolls.map(payroll => [
    employeeCode(payroll), employeeName(payroll), payroll.baseSalary, payroll.standardWorkingDay,
    payroll.workingDays, payroll.totalProjectAllowance, payroll.totalAllowance, payroll.totalPayCut,
    payroll.grossSalary, payroll.netSalary, statusText(payroll.status), formatDate(payroll.calculatedAt)
  ]);
  const period = state.periods.find(item => item.payrollPeriodID === state.periodId);
  downloadFile(`BangLuong_${period?.month || "ky"}_${period?.year || ""}.csv`, "\uFEFF" + [headers, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
  toast("Đã xuất file CSV bảng lương.", "success");
}

export { updatePeriodOptions, loadPeriods, loadPayrolls, renderPayrollTable, updateEmployeeOptions, loadEmployeesForPayrollCreation, runPeriodOperation, createPayrolls, calculateAll, exportPayrolls };
