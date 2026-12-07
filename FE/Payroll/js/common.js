const pageInfo = {
  table: ["Bảng lương & tính toán", "Mở kỳ, đồng bộ công và lương, khởi tạo và tính bảng lương."],
  adjustments: ["Phụ cấp & khấu trừ", "Quản lý các khoản điều chỉnh trong bảng lương nháp."],
  approval: ["Phê duyệt & chi trả", "Phê duyệt bảng lương đã tính và xác nhận chi trả."],
  payslip: ["Phiếu lương", "Tra cứu, in hoặc xuất phiếu lương theo nhân viên và kỳ."],
  statistics: ["Thống kê lương", "Thống kê tổng lương theo kỳ, theo quý và theo nhân viên."]
};
const state = {
  page: "table",
  periods: [],
  periodId: "",
  payrolls: [],
  adjustments: [],
  selectedPayrollId: "",
  selectedApprovalIds: new Set(),
  catalogKind: "allowance",
  catalogItems: [],
  editingCatalogItem: null,
  adjustmentKind: "allowance",
  currentPayslip: null,
  selectedPayslipPayroll: null,
  statisticsYear: new Date().getFullYear(),
  statisticsQuarter: "",
  statisticsEmployeeID: ""
};
const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });
const titlesByStatus = { draft: "Bản nháp", calculated: "Chờ duyệt", approved: "Đã duyệt", paid: "Đã chi trả", in_progress: "Đang xử lý", completed: "Đã hoàn tất" };
// Lấy phần tử đầu tiên khớp với CSS selector.
const $ = (selector, root = document) => root.querySelector(selector);
// Lấy tất cả phần tử khớp selector dưới dạng mảng.
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Mã hóa nội dung trước khi chèn vào HTML.
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

// Định dạng số tiền theo đơn vị VND.
function formatMoney(value) {
  return money.format(Number(value) || 0);
}

// Định dạng số theo quy ước tiếng Việt.
function formatNumber(value) {
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(Number(value) || 0);
}

// Định dạng ngày giờ; trả về dấu gạch nếu giá trị không hợp lệ.
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN");
}

// Chuyển mã trạng thái API sang nhãn hiển thị.
function statusText(value) {
  const status = String(value || "").toLowerCase();
  return titlesByStatus[status] || value || "—";
}

// Tạo nhãn trạng thái có CSS class tương ứng.
function statusBadge(value) {
  const status = String(value || "").toLowerCase();
  const klass = ["draft", "calculated", "approved", "paid"].includes(status) ? status : "other";
  return `<span class="status ${klass}">${escapeHtml(statusText(status))}</span>`;
}

// Lấy mã nhân viên, dùng một phần ID nếu API không trả mã.
function employeeCode(payroll) {
  return payroll.employeeCode || String(payroll.employeeID || "").slice(0, 8).toUpperCase() || "—";
}

// Lấy tên nhân viên hoặc tạo nhãn thay thế.
function employeeName(payroll) {
  return payroll.employeeName || `Nhân viên ${employeeCode(payroll)}`;
}

// Tạo HTML hiển thị tên và mã nhân viên.
function employeeCell(payroll) {
  return `<div class="emp-name">${escapeHtml(employeeName(payroll))}</div><div class="emp-code">${escapeHtml(employeeCode(payroll))}</div>`;
}

// Hiển thị thông báo tạm thời cho người dùng.
function toast(message, type = "") {
  const item = document.createElement("div");
  item.className = `toast ${type}`.trim();
  item.textContent = message;
  $("#toast-region").append(item);
  window.setTimeout(() => item.remove(), 6000);
}

// Khóa nút khi đang xử lý và khôi phục nội dung sau đó.
function setBusy(button, busy) {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Đang xử lý...";
  } else {
    button.disabled = false;
    if (button.dataset.originalText) button.textContent = button.dataset.originalText;
  }
}

// Chạy tác vụ giao diện, báo lỗi bằng toast và luôn khôi phục nút.
async function runAction(button, action) {
  setBusy(button, true);
  try { await action(); }
  catch (error) { toast(error.message, "error"); }
  finally { setBusy(button, false); }
}

// Tạo và tải xuống một tệp ở phía trình duyệt.
function downloadFile(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export {
  pageInfo,
  state,
  $,
  $$,
  escapeHtml,
  formatMoney,
  formatNumber,
  formatDate,
  statusText,
  statusBadge,
  employeeCode,
  employeeName,
  employeeCell,
  toast,
  setBusy,
  runAction,
  downloadFile
};
