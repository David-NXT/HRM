import { state, $, formatMoney } from "../common.js";
import { payrollApi } from "../api.js";

// Hiển thị tổng hợp lương theo từng kỳ trong năm.
function renderPeriodStatistics(rows) {
  $("#period-statistics-rows").innerHTML = rows.length ? rows.map(item => `
    <tr>
      <td><strong>Tháng ${String(item.month).padStart(2, "0")}/${item.year}</strong></td>
      <td class="amount">${item.employeeCount}</td>
      <td class="amount">${formatMoney(item.totalBaseSalary)}</td>
      <td class="amount">${formatMoney(item.totalAllowance)}</td>
      <td class="amount">${formatMoney(item.totalProjectAllowance)}</td>
      <td class="amount">${formatMoney(item.totalPayCut)}</td>
      <td class="amount">${formatMoney(item.totalGrossSalary)}</td>
      <td class="amount"><strong>${formatMoney(item.totalNetSalary)}</strong></td>
    </tr>`).join("") : '<tr><td class="empty" colspan="8">Không có dữ liệu theo kỳ.</td></tr>';
  $("#period-statistics-caption").textContent = `Tổng hợp các kỳ trong năm ${state.statisticsYear}.`;
}

// Hiển thị tổng hợp theo quý và cập nhật các chỉ số.
function renderQuarterStatistics(rows) {
  $("#quarter-statistics-rows").innerHTML = rows.length ? rows.map(item => `
    <tr>
      <td><strong>Quý ${item.quarter}/${item.year}</strong></td>
      <td class="amount">${item.employeeCount}</td>
      <td class="amount">${item.payrollCount}</td>
      <td class="amount">${formatMoney(item.totalGrossSalary)}</td>
      <td class="amount"><strong>${formatMoney(item.totalNetSalary)}</strong></td>
    </tr>`).join("") : '<tr><td class="empty" colspan="5">Không có dữ liệu theo quý.</td></tr>';

  const totals = rows.reduce((sum, item) => ({
    net: sum.net + Number(item.totalNetSalary || 0),
    gross: sum.gross + Number(item.totalGrossSalary || 0),
    allowance: sum.allowance + Number(item.totalAllowance || 0) + Number(item.totalProjectAllowance || 0),
    payCut: sum.payCut + Number(item.totalPayCut || 0)
  }), { net: 0, gross: 0, allowance: 0, payCut: 0 });
  $("#statistics-net").textContent = formatMoney(totals.net);
  $("#statistics-gross").textContent = formatMoney(totals.gross);
  $("#statistics-allowance").textContent = formatMoney(totals.allowance);
  $("#statistics-paycut").textContent = formatMoney(totals.payCut);
}

// Hiển thị chi tiết thống kê theo quý của một nhân viên.
function renderEmployeeQuarterStatistics(rows) {
  $("#employee-quarter-statistics-rows").innerHTML = rows.length ? rows.map(item => `
    <tr>
      <td><strong>Quý ${item.quarter}/${item.year}</strong></td>
      <td class="amount">${item.payrollCount}</td>
      <td class="amount">${formatMoney(item.totalBaseSalary)}</td>
      <td class="amount">${formatMoney(item.totalAllowance)}</td>
      <td class="amount">${formatMoney(item.totalProjectAllowance)}</td>
      <td class="amount">${formatMoney(item.totalPayCut)}</td>
      <td class="amount">${formatMoney(item.totalGrossSalary)}</td>
      <td class="amount"><strong>${formatMoney(item.totalNetSalary)}</strong></td>
    </tr>`).join("") : '<tr><td class="empty" colspan="8">Nhân viên không có dữ liệu trong khoảng đã chọn.</td></tr>';
}

// Tải thống kê năm, quý và nhân viên theo bộ lọc hiện tại.
async function loadStatistics() {
  $("#statistics-year").value = state.statisticsYear;
  $("#statistics-quarter").value = state.statisticsQuarter;
  const quarterQuery = state.statisticsQuarter
    ? `&quarter=${encodeURIComponent(state.statisticsQuarter)}`
    : "";

  const [periodRows, quarterRows] = await Promise.all([
    payrollApi(`api/payroll-statistics/periods?year=${encodeURIComponent(state.statisticsYear)}`),
    payrollApi(`api/payroll-statistics/quarters/${encodeURIComponent(state.statisticsYear)}?${quarterQuery.replace(/^&/, "")}`)
  ]);

  renderPeriodStatistics(periodRows || []);
  renderQuarterStatistics(quarterRows || []);

  if (state.statisticsEmployeeID) {
    const employeeQuarterRows = await payrollApi(
      `api/payroll-statistics/employees/${encodeURIComponent(state.statisticsEmployeeID)}/quarters/${encodeURIComponent(state.statisticsYear)}${quarterQuery ? `?${quarterQuery.slice(1)}` : ""}`
    );
    renderEmployeeQuarterStatistics(employeeQuarterRows || []);
  } else {
    renderEmployeeQuarterStatistics([]);
  }
}

export { loadStatistics };
