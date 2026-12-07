import { state, $, escapeHtml, formatMoney, formatNumber, statusText, statusBadge, employeeCode, employeeName, toast, downloadFile } from "../common.js";
import { payrollApi } from "../api.js";

// Tải phiếu lương của nhân viên đang chọn nếu đã phát hành.
async function loadPayslip() {
  const payrollId = $("#payslip-employee").value;
  const payroll = state.payrolls.find(item => item.payrollID === payrollId);
  state.currentPayslip = null;
  state.selectedPayslipPayroll = payroll || null;
  if (!payroll) {
    $("#payslip-content").className = "empty";
    $("#payslip-content").textContent = "Chưa có bảng lương trong kỳ đã chọn.";
    $("#export-payslip").disabled = true;
    $("#print-payslip").disabled = true;
    return;
  }
  try {
    const payslip = await payrollApi(`api/payslips/${encodeURIComponent(payroll.payrollID)}`, { allowNotFound: true });
    if (!payslip) {
      $("#payslip-content").className = "notice";
      $("#payslip-content").textContent = `Phiếu lương chưa được phát hành cho ${employeeName(payroll)} (${employeeCode(payroll)}).`;
      $("#export-payslip").disabled = true;
      $("#print-payslip").disabled = true;
      return;
    }
    state.currentPayslip = payslip;
    $("#export-payslip").disabled = false;
    $("#print-payslip").disabled = false;
    renderPayslip(payroll, payslip);
  } catch (error) {
    $("#payslip-content").className = "notice";
    $("#payslip-content").textContent = `Không tải được phiếu lương: ${error.message}`;
    $("#export-payslip").disabled = true;
    $("#print-payslip").disabled = true;
  }
}

// Tạo các dòng chi tiết phụ cấp hoặc khấu trừ trên phiếu lương.
function payslipLines(items, nameKey) {
  return (items || []).map(item => `<div class="slip-line"><span>${escapeHtml(item[nameKey])}${item.description ? ` <span class="muted">· ${escapeHtml(item.description)}</span>` : ""}</span><strong>${formatMoney(item.amount)}</strong></div>`).join("");
}

// Hiển thị nội dung phiếu lương lên trang.
function renderPayslip(payroll, slip) {
  const allowances = [
    ...(Number(slip.totalProjectAllowance) > 0 ? [{ allowanceTypeName: "Phụ cấp dự án", amount: slip.totalProjectAllowance }] : []),
    ...(slip.allowances || [])
  ];
  const payCuts = slip.payCuts || [];
  $("#payslip-content").className = "payslip";
  $("#payslip-content").innerHTML = `
    <div class="slip-heading"><h2>PHIẾU LƯƠNG NHÂN VIÊN</h2><div>Tháng ${String(slip.month).padStart(2, "0")}/${slip.year}</div><div style="margin-top:7px">${statusBadge(slip.status)}</div></div>
    <div class="slip-employee">
      <div><span class="muted">Mã nhân viên:</span> <strong>${escapeHtml(slip.employeeCode || employeeCode(payroll))}</strong></div>
      <div><span class="muted">Họ và tên:</span> <strong>${escapeHtml(slip.employeeName || employeeName(payroll))}</strong></div>
      <div><span class="muted">Công chuẩn:</span> ${formatNumber(slip.standardWorkingDay)} ngày</div>
      <div><span class="muted">Công thực tế:</span> ${formatNumber(slip.workingDays)} ngày</div>
      <div><span class="muted">Lương cơ bản:</span> ${formatMoney(slip.baseSalary)}</div>
      <div><span class="muted">Lương Gross:</span> ${formatMoney(slip.grossSalary)}</div>
    </div>
    <div class="slip-grid">
      <div class="slip-section"><h3>Phụ cấp (+)</h3>${allowances.length ? payslipLines(allowances, "allowanceTypeName") : '<div class="muted">Không có phụ cấp</div>'}<div class="slip-line"><strong>Tổng phụ cấp</strong><strong>${formatMoney(slip.totalAllowance)}</strong></div></div>
      <div class="slip-section"><h3>Khấu trừ (−)</h3>${payCuts.length ? payslipLines(payCuts, "payCutReasonName") : '<div class="muted">Không có khoản khấu trừ</div>'}<div class="slip-line"><strong>Tổng khấu trừ</strong><strong>${formatMoney(slip.totalPayCut)}</strong></div></div>
    </div>
    <div class="slip-net"><span>THỰC LĨNH (NET SALARY)</span><span>${formatMoney(slip.netSalary)}</span></div>`;
}

// Xuất phiếu lương hiện tại thành tệp văn bản.
function exportPayslip() {
  const slip = state.currentPayslip;
  const payroll = state.selectedPayslipPayroll;
  if (!slip || !payroll) return toast("Chưa có phiếu lương để xuất.", "error");
  const lines = [
    "PHIẾU LƯƠNG NHÂN VIÊN",
    `Tháng: ${String(slip.month).padStart(2, "0")}/${slip.year}`,
    `Mã nhân viên: ${slip.employeeCode || employeeCode(payroll)}`,
    `Họ tên: ${slip.employeeName || employeeName(payroll)}`,
    `Trạng thái: ${statusText(slip.status)}`,
    `Lương cơ bản: ${formatMoney(slip.baseSalary)}`,
    `Công chuẩn: ${formatNumber(slip.standardWorkingDay)} ngày`,
    `Công thực tế: ${formatNumber(slip.workingDays)} ngày`,
    `Lương Gross: ${formatMoney(slip.grossSalary)}`,
    `Phụ cấp dự án: ${formatMoney(slip.totalProjectAllowance)}`,
    "Phụ cấp:",
    ...(slip.allowances || []).map(item => `  + ${item.allowanceTypeName}: ${formatMoney(item.amount)}`),
    `Tổng phụ cấp: ${formatMoney(slip.totalAllowance)}`,
    "Khấu trừ:",
    ...(slip.payCuts || []).map(item => `  - ${item.payCutReasonName}: ${formatMoney(item.amount)}`),
    `Tổng khấu trừ: ${formatMoney(slip.totalPayCut)}`,
    `THỰC LĨNH: ${formatMoney(slip.netSalary)}`
  ];
  downloadFile(`PhieuLuong_${employeeCode(payroll)}_${slip.month}_${slip.year}.txt`, lines.join("\r\n"), "text/plain;charset=utf-8");
}

export { loadPayslip, exportPayslip };
