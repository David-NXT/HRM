import { state, $, escapeHtml, formatMoney, formatNumber, statusText, employeeCode, employeeName, toast, setBusy, runAction } from "../common.js";
import { payrollApi, postJson } from "../api.js";
import { loadPayrolls } from "./payroll.js";

// Tải và hiển thị phụ cấp, khấu trừ của nhân viên đang chọn.
async function loadAdjustmentDetails() {
  const employeeId = $("#adjustment-employee").value;
  state.selectedPayrollId = employeeId;
  const payroll = state.payrolls.find(item => item.payrollID === employeeId);
  const draftPayrolls = state.payrolls.filter(item => String(item.status).toLowerCase() === "draft");
  $("#add-allowance").disabled = draftPayrolls.length === 0;
  $("#add-paycut").disabled = draftPayrolls.length === 0;
  if (!payroll) {
    $("#adjustment-summary").textContent = state.payrolls.length
      ? "Không có bảng lương nháp trong kỳ; không thể thêm điều chỉnh."
      : "Chưa có dữ liệu bảng lương cho kỳ này.";
    $("#adjustment-rows").innerHTML = '<tr><td class="empty" colspan="4">Chọn nhân viên để xem các khoản.</td></tr>';
    return;
  }
  try {
    const detail = await payrollApi(`api/payrolls/${encodeURIComponent(payroll.payrollID)}`);
    const allowances = detail?.allowances || [];
    const payCuts = detail?.payCuts || [];
    state.adjustments = [
      ...allowances.map(item => ({ name: item.allowanceTypeName, description: item.description, rate: item.rateApplied, amount: item.amount, type: "Phụ cấp" })),
      ...payCuts.map(item => ({ name: item.payCutReasonName, description: item.description, rate: item.rateApplied, amount: item.amount, type: "Khấu trừ" }))
    ];
    $("#adjustment-summary").innerHTML = `<strong>${escapeHtml(employeeCode(payroll))} · ${escapeHtml(employeeName(payroll))}</strong><br>
      Trạng thái: ${escapeHtml(statusText(payroll.status))}<br>
      Lương cơ bản: ${formatMoney(detail?.baseSalary ?? payroll.baseSalary)} · Phụ cấp dự án: ${formatMoney(detail?.totalProjectAllowance ?? payroll.totalProjectAllowance)}<br>
      Phụ cấp khác: ${formatMoney(detail?.totalAllowance ?? payroll.totalAllowance)} · Khấu trừ: ${formatMoney(detail?.totalPayCut ?? payroll.totalPayCut)}`;
    $("#adjustment-rows").innerHTML = state.adjustments.length ? state.adjustments.map(item => `
      <tr><td>${escapeHtml(item.name)}<div class="emp-code">${escapeHtml(item.type)}</div></td><td>${escapeHtml(item.description)}</td>
      <td class="amount">${formatNumber(Number(item.rate) > 0 && Number(item.rate) <= 1 ? Number(item.rate) * 100 : item.rate)}%</td>
      <td class="amount"><strong>${formatMoney(item.amount)}</strong></td></tr>`).join("")
      : '<tr><td class="empty" colspan="4">Nhân viên chưa có phụ cấp hoặc khấu trừ.</td></tr>';
  } catch (error) {
    $("#adjustment-summary").textContent = `Không tải được chi tiết: ${error.message}`;
    $("#adjustment-rows").innerHTML = '<tr><td class="empty" colspan="4">Không thể tải dữ liệu chi tiết.</td></tr>';
  }
}

// Lọc danh sách nhân viên trong khu vực điều chỉnh.
function filterAdjustmentEmployees() {
  const query = $("#adjustment-search").value.trim().toLocaleLowerCase("vi");
  const select = $("#adjustment-employee");
  const selectedId = state.selectedPayrollId;
  const matches = state.payrolls.filter(payroll => `${employeeCode(payroll)} ${employeeName(payroll)}`.toLocaleLowerCase("vi").includes(query));
  select.innerHTML = matches.map(payroll =>
    `<option value="${escapeHtml(payroll.payrollID)}">${escapeHtml(employeeCode(payroll))} — ${escapeHtml(employeeName(payroll))} (${escapeHtml(statusText(payroll.status))})</option>`
  ).join("") || '<option value="">Không tìm thấy nhân viên</option>';
  select.value = matches.some(item => item.payrollID === selectedId) ? selectedId : matches[0]?.payrollID || "";
  state.selectedPayrollId = select.value;
  loadAdjustmentDetails();
}

// Mở hộp thoại thêm phụ cấp hoặc khấu trừ cho bảng lương nháp.
async function openAdjustment(kind) {
  if (!state.periodId) return toast("Vui lòng chọn kỳ lương.", "error");
  const drafts = state.payrolls.filter(payroll => String(payroll.status).toLowerCase() === "draft");
  if (!drafts.length) return toast("Kỳ lương không có bảng lương nháp để điều chỉnh.", "error");
  state.adjustmentKind = kind;
  const catalog = await payrollApi(kind === "allowance"
    ? "api/payroll-catalog/allowances?activeOnly=true"
    : "api/payroll-catalog/pay-cuts?activeOnly=true");
  if (!catalog.length) return toast("Danh mục đang trống. Hãy thêm khoản trong Quản lý danh mục trước.", "error");
  $("#adjustment-dialog-title").textContent = kind === "allowance" ? "Thêm phụ cấp" : "Thêm khoản khấu trừ";
  $("#adjust-catalog").innerHTML = catalog.map(item =>
    `<option value="${escapeHtml(item.id)}" data-kind="${escapeHtml(item.calculationType)}" data-rate="${escapeHtml(item.defaultRate)}" data-description="${escapeHtml(item.description)}">${escapeHtml(item.name)} · ${escapeHtml(calculationLabel(item.calculationType))}</option>`
  ).join("");
  $("#adjust-target").innerHTML = drafts.map(payroll =>
    `<option value="${escapeHtml(payroll.payrollID)}">${escapeHtml(employeeCode(payroll))} — ${escapeHtml(employeeName(payroll))} · ${formatMoney(payroll.baseSalary)}</option>`
  ).join("");
  $("#adjust-all-drafts").checked = false;
  $("#adjust-target").disabled = false;
  $("#adjust-target").value = drafts.some(item => item.payrollID === state.selectedPayrollId) ? state.selectedPayrollId : drafts[0].payrollID;
  $("#adjust-catalog").dispatchEvent(new Event("change"));
  $("#adjustment-dialog").showModal();
}

// Chuyển kiểu tính của danh mục thành nhãn giao diện.
function calculationLabel(type) {
  return type === "percentage" ? "Phần trăm" : type === "formula" ? "Công thức" : "Cố định";
}

// Cập nhật nhãn, giá trị mặc định và số tiền ước tính.
function updateAdjustmentHint() {
  const option = $("#adjust-catalog").selectedOptions[0];
  if (!option) return;
  const type = option.dataset.kind;
  const defaultRate = Number(option.dataset.rate || 0);
  const isPercentage = type === "percentage";
  $("#adjust-value-label").textContent = isPercentage ? "Tỷ lệ áp dụng (%)" : "Số tiền áp dụng (VNĐ)";
  $("#adjust-value").max = isPercentage ? "100" : "100000000";
  $("#adjust-value").value = isPercentage && defaultRate > 0 && defaultRate <= 1 ? defaultRate * 100 : defaultRate;
  $("#adjust-description").value = option.dataset.description || "";
  const selected = state.payrolls.find(item => item.payrollID === $("#adjust-target").value);
  const value = Number($("#adjust-value").value || 0);
  const amount = isPercentage ? (Number(selected?.baseSalary || 0) * value / 100) : value;
  $("#adjust-hint").textContent = isPercentage
    ? `Tỷ lệ tính trên lương cơ bản từng nhân viên. Tạm tính cho người đang chọn: ${formatMoney(amount)}.`
    : type === "formula"
      ? "Nhập số tiền đã xác định theo công thức của khoản này."
      : "Số tiền nhập sẽ áp dụng cho nhân viên được chọn.";
}

// Gửi khoản điều chỉnh cho một hoặc nhiều bảng lương nháp.
async function submitAdjustment(event) {
  event.preventDefault();
  const option = $("#adjust-catalog").selectedOptions[0];
  const amountOrRate = Number($("#adjust-value").value);
  if (!option || !Number.isFinite(amountOrRate) || amountOrRate <= 0) return toast("Vui lòng chọn khoản và nhập giá trị lớn hơn 0.", "error");
  const targets = $("#adjust-all-drafts").checked
    ? state.payrolls.filter(payroll => String(payroll.status).toLowerCase() === "draft")
    : [state.payrolls.find(payroll => payroll.payrollID === $("#adjust-target").value)].filter(Boolean);
  if (!targets.length) return toast("Vui lòng chọn ít nhất một nhân viên.", "error");
  if (targets.length > 1 && !window.confirm(`Áp dụng khoản này cho ${targets.length} nhân viên?`)) return;
  const isAllowance = state.adjustmentKind === "allowance";
  const isPercentage = option.dataset.kind === "percentage";
  let success = 0;
  const failures = [];
  const submit = $("#adjustment-form").querySelector('[type="submit"]');
  setBusy(submit, true);
  try {
    for (const payroll of targets) {
      const rateApplied = isPercentage ? amountOrRate / 100 : 1;
      const amount = isPercentage ? Math.round(Number(payroll.baseSalary || 0) * rateApplied * 100) / 100 : amountOrRate;
      const payload = {
        [isAllowance ? "allowanceTypeID" : "payCutReasonID"]: option.value,
        amount,
        rateApplied,
        description: $("#adjust-description").value.trim() || option.textContent.split(" · ")[0]
      };
      try {
        await payrollApi(`api/payroll-adjustments/${encodeURIComponent(payroll.payrollID)}/${isAllowance ? "allowances" : "paycuts"}`, postJson(payload));
        success++;
      } catch (error) { failures.push(`${employeeCode(payroll)}: ${error.message}`); }
    }
    $("#adjustment-dialog").close();
    toast(`Đã thêm thành công ${success}/${targets.length} nhân viên.` + (failures.length ? ` Lỗi: ${failures.slice(0, 3).join(" | ")}` : ""), failures.length ? "error" : "success");
    await loadPayrolls();
    await loadAdjustmentDetails();
  } finally {
    setBusy(submit, false);
  }
}

// Tải danh mục phụ cấp hoặc khấu trừ đang mở.
async function loadCatalog() {
  state.catalogItems = await payrollApi(state.catalogKind === "allowance"
    ? "api/payroll-catalog/allowances"
    : "api/payroll-catalog/pay-cuts");
  $("#catalog-rows").innerHTML = state.catalogItems.length ? state.catalogItems.map(item => `
    <tr>
      <td><strong>${escapeHtml(item.name)}</strong></td><td>${escapeHtml(item.description)}</td>
      <td>${escapeHtml(calculationLabel(item.calculationType))}</td>
      <td class="amount">${escapeHtml(formatCatalogRate(item))}</td>
      <td>${item.status === "active" ? '<span class="status paid">Đang dùng</span>' : '<span class="status other">Ngừng dùng</span>'}</td>
      <td><div class="catalog-actions"><button class="button small" data-catalog-edit="${escapeHtml(item.id)}">Sửa</button>
        <button class="button small ${item.status === "active" ? "danger" : ""}" data-catalog-toggle="${escapeHtml(item.id)}">${item.status === "active" ? "Ngừng dùng" : "Kích hoạt"}</button></div></td>
    </tr>`).join("") : '<tr><td class="empty" colspan="6">Danh mục chưa có dữ liệu.</td></tr>';
}

// Định dạng giá trị mặc định theo kiểu tính của danh mục.
function formatCatalogRate(item) {
  const rate = Number(item.defaultRate || 0);
  return item.calculationType === "percentage"
    ? `${formatNumber(rate > 0 && rate <= 1 ? rate * 100 : rate)}%`
    : formatMoney(rate);
}

// Tạo endpoint danh mục theo loại khoản và ID tùy chọn.
function catalogPath(kind, id = "") {
  const collection = kind === "allowance" ? "allowances" : "pay-cuts";
  return `api/payroll-catalog/${collection}${id ? `/${encodeURIComponent(id)}` : ""}`;
}

// Mở form tạo mới hoặc chỉnh sửa danh mục.
function openCatalogEditor(item = null) {
  state.editingCatalogItem = item;
  $("#catalog-editor-title").textContent = item ? "Sửa danh mục" : "Thêm danh mục";
  $("#catalog-name").value = item?.name || "";
  $("#catalog-description").value = item?.description || "";
  $("#catalog-calculation").value = item?.calculationType || "fixed";
  let initialRate = Number(item?.defaultRate || 0);
  if (item?.calculationType === "percentage" && initialRate > 0 && initialRate <= 1) initialRate *= 100;
  $("#catalog-default").value = initialRate;
  $("#catalog-active").checked = item?.status !== "inactive";
  updateCatalogDefaultLabel();
  $("#catalog-editor-dialog").showModal();
}

// Đổi nhãn và giới hạn nhập theo kiểu tính được chọn.
function updateCatalogDefaultLabel() {
  $("#catalog-default-label").textContent = $("#catalog-calculation").value === "percentage" ? "Giá trị mặc định (%)" : "Giá trị mặc định (VNĐ)";
  $("#catalog-default").max = $("#catalog-calculation").value === "percentage" ? "100" : "100000000";
}

// Tạo mới hoặc cập nhật danh mục phụ cấp/khấu trừ.
async function submitCatalog(event) {
  event.preventDefault();
  const body = {
    name: $("#catalog-name").value.trim(),
    description: $("#catalog-description").value.trim(),
    calculationType: $("#catalog-calculation").value,
    defaultRate: Number($("#catalog-default").value),
    isActive: $("#catalog-active").checked
  };
  if (!body.name) return toast("Vui lòng nhập tên danh mục.", "error");
  const button = $("#catalog-form").querySelector('[type="submit"]');
  await runAction(button, async () => {
    const existing = state.editingCatalogItem;
    await payrollApi(catalogPath(state.catalogKind, existing?.id), existing
      ? { method: "PUT", body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }
      : postJson(body));
    $("#catalog-editor-dialog").close();
    toast(existing ? "Đã cập nhật danh mục." : "Đã thêm danh mục.", "success");
    await loadCatalog();
  });
}

// Kích hoạt hoặc ngừng sử dụng một mục trong danh mục.
async function toggleCatalogItem(id) {
  const item = state.catalogItems.find(entry => entry.id === id);
  if (!item) return;
  const activating = item.status !== "active";
  if (!activating && !window.confirm(`Ngừng sử dụng “${item.name}”? Dữ liệu lương cũ vẫn được giữ.`)) return;
  await runAction(null, async () => {
    if (activating) {
      await payrollApi(catalogPath(state.catalogKind, id), {
        method: "PUT",
        body: JSON.stringify({
          name: item.name, description: item.description, calculationType: item.calculationType,
          defaultRate: item.defaultRate, isActive: true
        }),
        headers: { "Content-Type": "application/json" }
      });
    } else {
      await payrollApi(catalogPath(state.catalogKind, id), { method: "DELETE" });
    }
    await loadCatalog();
    toast(activating ? "Đã kích hoạt danh mục." : "Đã ngừng sử dụng danh mục.", "success");
  });
}

export { loadAdjustmentDetails, filterAdjustmentEmployees, openAdjustment, calculationLabel, updateAdjustmentHint, submitAdjustment, loadCatalog, formatCatalogRate, catalogPath, openCatalogEditor, updateCatalogDefaultLabel, submitCatalog, toggleCatalogItem };
