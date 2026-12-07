import { pageInfo, state, $, $$, escapeHtml, statusText, toast, runAction } from "./common.js";
import { configureApi, payrollApi, postJson } from "./api.js";
import {
  loadPeriods,
  loadPayrolls,
  renderPayrollTable,
  runPeriodOperation,
  createPayrolls,
  calculateAll,
  exportPayrolls
} from "./features/payroll.js";
import {
  loadAdjustmentDetails,
  filterAdjustmentEmployees,
  openAdjustment,
  updateAdjustmentHint,
  submitAdjustment,
  loadCatalog,
  openCatalogEditor,
  updateCatalogDefaultLabel,
  submitCatalog,
  toggleCatalogItem
} from "./features/adjustments.js";
import { renderApprovals, applyApproval } from "./features/approvals.js";
import { loadPayslip, exportPayslip } from "./features/payslips.js";
import { loadStatistics } from "./features/statistics.js";

// Cập nhật tiêu đề trang và breadcrumb.
function updatePageHeader(page) {
  $("#page-title").textContent = pageInfo[page][0];
  $("#page-subtitle").textContent = pageInfo[page][1];
  $("#breadcrumb-current").textContent = pageInfo[page][0];
}

// Tải dữ liệu chung và dữ liệu riêng của trang đang mở.
async function loadCurrentPageData() {
  await loadPayrolls();

  if (state.page === "adjustments") {
    await loadAdjustmentDetails();
  } else if (state.page === "payslip") {
    await loadPayslip();
  } else if (state.page === "statistics") {
    await loadStatistics();
  }
}

// Chuyển trang, cập nhật menu rồi tải dữ liệu tương ứng.
async function showPage(page) {
  state.page = page;
  $$(".nav button").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  Object.keys(pageInfo).forEach(key => {
    $(`#page-${key}`).hidden = key !== page;
  });
  updatePageHeader(page);
  await loadCurrentPageData();
}

// Đồng bộ trạng thái API lên thanh tiêu đề.
function updateConnectionStatus(isOnline) {
  const connection = $("#connection-state");
  connection.className = isOnline ? "connection online" : "connection offline";
  connection.lastElementChild.textContent = isOnline
    ? "Payroll API sẵn sàng"
    : "Không kết nối được API";
}

// Để API báo trạng thái mạng về giao diện mà không phụ thuộc trực tiếp vào DOM.
configureApi(updateConnectionStatus);

// Gắn các sự kiện giao diện với hàm xử lý tương ứng.
function wireEvents() {
  $$(".nav button").forEach(button => button.addEventListener("click", () => runAction(null, () => showPage(button.dataset.page))));
  $$(".period-select").forEach(select => select.addEventListener("change", () => runAction(null, async () => {
    state.periodId = select.value;
    $$(".period-select").forEach(item => { item.value = state.periodId; });
    state.selectedPayrollId = "";
    state.selectedApprovalIds.clear();
    await loadCurrentPageData();
  })));

  $("#refresh-page").addEventListener("click", event => runAction(event.currentTarget, async () => {
    await loadPeriods();
    await loadCurrentPageData();
    toast("Đã tải lại dữ liệu.", "success");
  }));
  $("#payroll-search").addEventListener("input", renderPayrollTable);
  $("#new-period").addEventListener("click", () => {
    $("#period-month").value = new Date().getMonth() + 1;
    $("#period-year").value = new Date().getFullYear();
    $("#period-dialog").showModal();
  });
  $("#period-form").addEventListener("submit", event => {
    event.preventDefault();
    runAction($("#period-form").querySelector('[type="submit"]'), async () => {
      const period = await payrollApi("api/payroll-periods", postJson({
        month: Number($("#period-month").value), year: Number($("#period-year").value)
      }));
      $("#period-dialog").close();
      state.periodId = period?.payrollPeriodID || "";
      await loadPeriods();
      await loadPayrolls();
      toast("Đã mở kỳ lương mới.", "success");
    });
  });
  $("#sync-attendance").addEventListener("click", event => runPeriodOperation(event.currentTarget, "Đồng bộ chấm công", () =>
    payrollApi(`api/payroll-attendance/periods/${encodeURIComponent(state.periodId)}/sync`, { method: "POST" })
      .then(count => `Đã đồng bộ công cho ${count} nhân viên.`)));
  $("#sync-salary").addEventListener("click", event => runPeriodOperation(event.currentTarget, "Đồng bộ lương cơ bản", () =>
    payrollApi(`api/payroll-salary/periods/${encodeURIComponent(state.periodId)}/sync`, { method: "POST" })
      .then(count => `Đã đồng bộ lương cho ${count} nhân viên.`)));
  $("#create-payrolls").addEventListener("click", event => createPayrolls(event.currentTarget));
  $("#calculate-all").addEventListener("click", event => calculateAll(event.currentTarget));
  $("#export-payrolls").addEventListener("click", exportPayrolls);
  $("#reload-statistics").addEventListener("click", event => runAction(event.currentTarget, async () => {
    const year = Number($("#statistics-year").value);
    if (!Number.isInteger(year) || year < 1) throw new Error("Vui lòng nhập năm hợp lệ.");
    state.statisticsYear = year;
    state.statisticsQuarter = $("#statistics-quarter").value;
    state.statisticsEmployeeID = $("#statistics-employee").value;
    await loadStatistics();
  }));
  $("#statistics-quarter").addEventListener("change", () => {
    state.statisticsQuarter = $("#statistics-quarter").value;
  });
  $("#statistics-employee").addEventListener("change", () => {
    state.statisticsEmployeeID = $("#statistics-employee").value;
  });

  $("#adjustment-search").addEventListener("input", filterAdjustmentEmployees);
  $("#adjustment-employee").addEventListener("change", () => loadAdjustmentDetails());
  $("#reload-adjustments").addEventListener("click", event => runAction(event.currentTarget, loadAdjustmentDetails));
  $("#add-allowance").addEventListener("click", () => runAction(null, () => openAdjustment("allowance")));
  $("#add-paycut").addEventListener("click", () => runAction(null, () => openAdjustment("paycut")));
  $("#adjust-catalog").addEventListener("change", updateAdjustmentHint);
  $("#adjust-target").addEventListener("change", updateAdjustmentHint);
  $("#adjust-value").addEventListener("input", updateAdjustmentHint);
  $("#adjust-all-drafts").addEventListener("change", event => { $("#adjust-target").disabled = event.target.checked; updateAdjustmentHint(); });
  $("#adjustment-form").addEventListener("submit", submitAdjustment);

  $("#manage-catalog").addEventListener("click", () => runAction(null, async () => {
    $("#catalog-dialog").showModal();
    await loadCatalog();
  }));
  $$("[data-catalog-kind]").forEach(button => button.addEventListener("click", () => runAction(null, async () => {
    state.catalogKind = button.dataset.catalogKind;
    $$("[data-catalog-kind]").forEach(tab => tab.classList.toggle("active", tab === button));
    await loadCatalog();
  })));
  $("#catalog-add").addEventListener("click", () => openCatalogEditor());
  $("#catalog-rows").addEventListener("click", event => {
    const editId = event.target.closest("[data-catalog-edit]")?.dataset.catalogEdit;
    const toggleId = event.target.closest("[data-catalog-toggle]")?.dataset.catalogToggle;
    if (editId) openCatalogEditor(state.catalogItems.find(item => item.id === editId));
    if (toggleId) toggleCatalogItem(toggleId);
  });
  $("#catalog-calculation").addEventListener("change", updateCatalogDefaultLabel);
  $("#catalog-form").addEventListener("submit", submitCatalog);

  $("#approval-rows").addEventListener("change", event => {
    if (!event.target.matches(".approval-check")) return;
    const id = event.target.value;
    if (event.target.checked) state.selectedApprovalIds.add(id);
    else state.selectedApprovalIds.delete(id);
    renderApprovals();
  });
  $("#select-all-approvals").addEventListener("change", event => {
    state.selectedApprovalIds = event.target.checked
      ? new Set(state.payrolls.map(payroll => payroll.payrollID))
      : new Set();
    renderApprovals();
  });
  $("#approve-selected").addEventListener("click", event => applyApproval(state.selectedApprovalIds, "approved", "Phê duyệt", event.currentTarget, loadPayrolls));
  $("#pay-selected").addEventListener("click", event => applyApproval(state.selectedApprovalIds, "paid", "Xác nhận chi trả", event.currentTarget, loadPayrolls));
  $("#approve-all").addEventListener("click", event => applyApproval(new Set(state.payrolls.filter(item => String(item.status).toLowerCase() === "calculated").map(item => item.payrollID)), "approved", "Phê duyệt toàn kỳ", event.currentTarget, loadPayrolls));
  $("#pay-all").addEventListener("click", event => applyApproval(new Set(state.payrolls.filter(item => String(item.status).toLowerCase() === "approved").map(item => item.payrollID)), "paid", "Chi trả toàn kỳ", event.currentTarget, loadPayrolls));
  $("#reload-approvals").addEventListener("click", event => runAction(event.currentTarget, loadPayrolls));
  $("#lock-period").addEventListener("click", event => {
    if (!state.periodId) return toast("Vui lòng chọn kỳ lương.", "error");
    if (!window.confirm("Khóa và hoàn tất kỳ lương đang chọn? Hãy kiểm tra trạng thái chi trả trước khi tiếp tục.")) return;
    runAction(event.currentTarget, async () => {
      const result = await payrollApi(`api/payroll-period-management/${encodeURIComponent(state.periodId)}/update-status`, { method: "POST" });
      toast(`Đã cập nhật kỳ lương: ${statusText(result?.status || "completed")}.`, "success");
      await loadPeriods();
      await loadPayrolls();
    });
  });

  $("#payslip-employee").addEventListener("change", () => runAction(null, loadPayslip));
  $("#reload-payslip").addEventListener("click", event => runAction(event.currentTarget, loadPayslip));
  $("#export-payslip").addEventListener("click", exportPayslip);
  $("#print-payslip").addEventListener("click", () => window.print());
  $$("[data-close]").forEach(button => button.addEventListener("click", () => $(`#${button.dataset.close}`).close()));
  $$("dialog").forEach(dialog => dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  }));
}
// Đăng ký sự kiện và tải dữ liệu ban đầu.
async function initialize() {
  wireEvents();

  try {
    await loadPeriods();
    await loadCurrentPageData();
  } catch (error) {
    updateConnectionStatus(false);
    toast(error.message, "error");
    $("#payroll-rows").innerHTML = `<tr><td class="empty" colspan="10">${escapeHtml(error.message)}</td></tr>`;
  }
}

initialize();