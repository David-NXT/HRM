import { state, $, escapeHtml, formatMoney, formatDate, statusBadge, employeeCode, employeeName, employeeCell, toast, runAction } from "../common.js";
import { payrollApi } from "../api.js";

// Cập nhật bảng, bộ đếm và trạng thái các nút phê duyệt.
function renderApprovals() {
  const calculated = state.payrolls.filter(payroll => String(payroll.status).toLowerCase() === "calculated").length;
  const approved = state.payrolls.filter(payroll => String(payroll.status).toLowerCase() === "approved").length;
  const paid = state.payrolls.filter(payroll => String(payroll.status).toLowerCase() === "paid").length;
  $("#approval-calculated").textContent = String(calculated);
  $("#approval-approved").textContent = String(approved);
  $("#approval-paid").textContent = String(paid);
  $("#approval-selected-count").textContent = String(state.selectedApprovalIds.size);
  $("#approval-rows").innerHTML = state.payrolls.length ? state.payrolls.map(payroll => `
    <tr>
      <td><input type="checkbox" class="approval-check" value="${escapeHtml(payroll.payrollID)}" ${state.selectedApprovalIds.has(payroll.payrollID) ? "checked" : ""} aria-label="Chọn bảng lương"></td>
      <td>${employeeCell(payroll)}</td>
      <td class="amount">${formatMoney(payroll.grossSalary)}</td>
      <td class="amount">${formatMoney(payroll.totalAllowance)}</td>
      <td class="amount">${formatMoney(payroll.totalPayCut)}</td>
      <td class="amount"><strong>${formatMoney(payroll.netSalary)}</strong></td>
      <td>${statusBadge(payroll.status)}</td>
      <td>${escapeHtml(formatDate(payroll.approvedAt))}</td>
      <td>${escapeHtml(formatDate(payroll.paidAt))}</td>
    </tr>`).join("") : '<tr><td class="empty" colspan="9">Chưa có bảng lương trong kỳ.</td></tr>';
  const eligibleApprove = [...state.selectedApprovalIds].some(id => state.payrolls.some(item => item.payrollID === id && String(item.status).toLowerCase() === "calculated"));
  const eligiblePay = [...state.selectedApprovalIds].some(id => state.payrolls.some(item => item.payrollID === id && String(item.status).toLowerCase() === "approved"));
  $("#approve-selected").disabled = !eligibleApprove;
  $("#pay-selected").disabled = !eligiblePay;
  $("#approve-all").disabled = calculated === 0;
  $("#pay-all").disabled = approved === 0;
  $("#select-all-approvals").checked = state.payrolls.length > 0 && state.payrolls.every(item => state.selectedApprovalIds.has(item.payrollID));
}



// Phê duyệt hoặc xác nhận chi trả cho các bảng lương đã chọn.
async function applyApproval(ids, targetStatus, label, button, onUpdated) {
  const target = state.payrolls.filter(payroll =>
    ids.has(payroll.payrollID) && String(payroll.status).toLowerCase() === (targetStatus === "approved" ? "calculated" : "approved"));
  if (!target.length) return toast(`Không có bảng lương phù hợp để ${label.toLocaleLowerCase("vi")}.`);
  if (!window.confirm(`${label} cho ${target.length} nhân viên?`)) return;
  await runAction(button, async () => {
    let succeeded = 0;
    const failures = [];
    for (const payroll of target) {
      try {
        if (targetStatus === "approved") {
          await payrollApi(`api/payroll-approval/${encodeURIComponent(payroll.payrollID)}/approve`, { method: "POST" });
        } else {
          await payrollApi(`api/payroll-payment/${encodeURIComponent(payroll.payrollID)}/mark-as-paid`, { method: "POST" });
        }
        succeeded++;
      } catch (error) { failures.push(`${employeeCode(payroll)}: ${error.message}`); }
    }
    state.selectedApprovalIds.clear();
    await onUpdated();
    toast(`${label} thành công ${succeeded}/${target.length}.` + (failures.length ? ` Lỗi: ${failures.slice(0, 3).join(" | ")}` : ""), failures.length ? "error" : "success");
  });
}

export { renderApprovals, applyApproval };
