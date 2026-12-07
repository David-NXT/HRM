"use strict";

/* =========================================================
 * 1. CẤU HÌNH & TRẠNG THÁI DÙNG CHUNG
 * ========================================================= */
const API_URL = "http://localhost:5231";

const state = {
  employees: [],
  departments: [],
  shifts: [],
  records: [],
  explanations: [],
  overtime: [],
  periods: [],
  summaries: [],
  config: { shifts: [], rules: [], "ot-rules": [] },
  currentPeriod: null,
  approvalSelection: null,
  configSelection: null
};

// Bộ nhớ đệm tạm trên Frontend để lọc nhanh không cần gọi lại API liên tục
const localCache = {
  records: [],
  leaves: [],
  overtime: [],
  explanations: [],
  isRecordsLoaded: false,
  isRequestsLoaded: false
};

let toastTimer = null;

/* =========================================================
 * 2. HÀM TIỆN ÍCH CƠ BẢN (DOM, NGÀY GIỜ, ĐỊNH DẠNG)
 * ========================================================= */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function today() {
  return toLocalDateString(new Date());
}

function monthNow() {
  return today().slice(0, 7);
}

function escapeHtml(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, ch => map[ch]);
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString("vi-VN");
}

function formatTime(value) {
  return value ? String(value).slice(0, 5) : "—";
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("vi-VN", { maximumFractionDigits: 2 });
}

function parseMinutes(timeStr) {
  const [h, m] = String(timeStr || "00:00").split(":").map(Number);
  return h * 60 + m;
}

function getStatusLabel(status) {
  const labels = {
    Present: "Có mặt",
    Late: "Đi trễ",
    Absent: "Vắng mặt",
    Leave: "Nghỉ",
    Pending: "Chờ duyệt",
    Approved: "Đã duyệt",
    Rejected: "Từ chối",
    Open: "Đang mở",
    Locked: "Đã khóa"
  };
  return labels[status] || status || "—";
}

function getStatusClass(status) {
  const classes = {
    Present: "ok",
    Approved: "ok",
    Locked: "ok",
    Late: "warn",
    Pending: "warn",
    Absent: "bad",
    Rejected: "bad",
    Leave: "info"
  };
  return classes[status] || "";
}

function renderStatusPill(status) {
  return `<span class="pill ${getStatusClass(status)}">${escapeHtml(getStatusLabel(status))}</span>`;
}

function emptyRow(cols, text = "Không có dữ liệu") {
  return `<tr><td class="empty" colspan="${cols}">${escapeHtml(text)}</td></tr>`;
}

function findEmployee(id) {
  return state.employees.find(e => e.employeeId === id);
}

function getEmployeeName(id) {
  return findEmployee(id)?.fullName || "—";
}

function getEmployeeCode(id) {
  return findEmployee(id)?.employeeCode || "—";
}

function getEmployeeDepartment(id) {
  return findEmployee(id)?.departmentName || "—";
}

function getFormValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function downloadCsv(filename, headers, rows) {
  const formatCell = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = "\ufeff" + [headers, ...rows].map(row => row.map(formatCell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

/* =========================================================
 * 3. GIAO TIẾP API & THÔNG BÁO GIAO DIỆN
 * ========================================================= */
function setApiStatus(isOnline) {
  $("#api-dot").className = `dot ${isOnline ? "online" : "offline"}`;
  $("#api-status-text").textContent = isOnline ? "Attendance API sẵn sàng" : "Không kết nối API";
}

function showToast(message) {
  const toastEl = $("#toast");
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
}

function showError(error, target = $("#global-alert")) {
  target.textContent = error?.message || String(error);
  target.className = "alert error show";
}

function clearError(target = $("#global-alert")) {
  target.textContent = "";
  target.className = "alert error";
}

async function api(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(`${API_URL}/${path.replace(/^\/+/, "")}`, { ...options, headers });
  } catch (error) {
    setApiStatus(false);
    throw new Error(`Không kết nối được Attendance API tại ${API_URL}. Hãy kiểm tra API và CORS. ${error.message}`);
  }

  setApiStatus(true);
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const detail = typeof data === "string"
      ? data
      : data?.detail || data?.title || data?.message || JSON.stringify(data || {});
    throw new Error(`HTTP ${response.status}: ${detail}`);
  }

  return data;
}

const post = (path, body) => api(path, { method: "POST", body: JSON.stringify(body) });
const put = (path, body) => api(path, { method: "PUT", body: JSON.stringify(body) });

/* =========================================================
 * 4. TẢI DỮ LIỆU DANH MỤC NỀN (NHÂN VIÊN, PHÒNG BAN, CA)
 * ========================================================= */
function fillEmployeeSelects() {
  const options = `<option value="">Chọn nhân viên</option>` + state.employees
    .map(e => `<option value="${escapeHtml(e.employeeId)}">${escapeHtml(e.employeeCode)} — ${escapeHtml(e.fullName)}</option>`)
    .join("");

  $$("[data-employee]").forEach(select => {
    const previous = select.value;
    select.innerHTML = options;
    if (state.employees.some(e => e.employeeId === previous)) {
      select.value = previous;
    }
  });

  const checkinSelect = $("#checkin-employee");
  const oldValue = checkinSelect.value;
  checkinSelect.innerHTML = options;
  if (state.employees.some(e => e.employeeId === oldValue)) {
    checkinSelect.value = oldValue;
  }
}

async function fetchAllEmployees() {
  const employees = [];
  let page = 1;
  while (true) {
    const result = await api(`api/employees?page=${page}&pageSize=500`);
    const items = result?.items || [];
    employees.push(...items);
    if (!items.length || employees.length >= (result.total || employees.length)) break;
    page++;
  }
  return employees;
}

async function loadEmployees() {
  const employees = await fetchAllEmployees();
  state.employees = employees;
  fillEmployeeSelects();

  const activeCount = employees.filter(e => !/inactive|terminated|đã nghỉ/i.test(e.status || "")).length;
  $("#stat-employees").textContent = formatNumber(activeCount);
}

async function loadDepartments() {
  state.departments = await api("api/Attendance/departments") || [];
  $("#overview-department").innerHTML = `<option value="">Tất cả phòng ban</option>` + state.departments
    .map(d => `<option value="${escapeHtml(d.id || d.departmentId)}">${escapeHtml(d.name || d.departmentName)}</option>`)
    .join("");
}

async function loadShifts() {
  state.shifts = await api("api/WorkShifts") || [];
  const activeShifts = state.shifts.filter(s => s.isActive !== false);
  const select = $("#checkin-shift");
  const previous = select.value;

  select.innerHTML = `<option value="">Chọn ca</option>` + activeShifts
    .map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${formatTime(s.startTime)}–${formatTime(s.endTime)})</option>`)
    .join("");

  if (state.shifts.some(s => s.id === previous)) {
    select.value = previous;
  } else if (activeShifts.length > 0) {
    select.value = activeShifts[0].id;
  }
}

/* =========================================================
 * 5. ĐIỀU HƯỚNG TRANG & TAB CON
 * ========================================================= */
function switchPage(pageName) {
  const titles = {
    overview: "Tổng quan",
    checkin: "Chấm công",
    requests: "Đơn yêu cầu",
    approvals: "Phê duyệt",
    reports: "Báo cáo kỳ công",
    config: "Cấu hình"
  };

  $$(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.page === pageName));
  $$(".page").forEach(page => page.classList.toggle("active", page.id === `page-${pageName}`));
  $("#crumb-title").textContent = titles[pageName] || "";
  clearError();

  if (pageName === "approvals") loadApprovals();
  if (pageName === "config") loadConfig();
  if (pageName === "checkin") {
    loadCheckinHistory();
    updateSelectedEmployee();
  }
}

function switchSubTab(container, panelPrefix, tabName) {
  $$(".subnav button", container).forEach(btn => btn.classList.toggle("active", btn.dataset.sub === tabName));
  $$(".subpanel", container.parentElement).forEach(panel => panel.classList.toggle("active", panel.id === `${panelPrefix}-${tabName}`));
}

/* =========================================================
 * 6. TRANG 1: TỔNG QUAN CHẤM CÔNG
 * ========================================================= */
function filterOverviewRecords(records) {
  const dateVal = $("#overview-date").value || null;
  const deptVal = $("#overview-department").value || null;
  const statusVal = $("#overview-status").value || null;
  const keyword = ($("#overview-keyword").value || "").trim().toLowerCase();

  let list = [...records];
  if (dateVal) list = list.filter(r => r.date === dateVal);
  if (statusVal) list = list.filter(r => r.status === statusVal);

  if (keyword) {
    list = list.filter(r => {
      const code = (r.employeeCode || getEmployeeCode(r.employeeId)).toLowerCase();
      const name = (r.employeeName || getEmployeeName(r.employeeId)).toLowerCase();
      return code.includes(keyword) || name.includes(keyword);
    });
  }

  if (deptVal) {
    list = list.filter(r => {
      const emp = findEmployee(r.employeeId);
      return emp && (emp.departmentId === deptVal || emp.departmentName === deptVal);
    });
  }

  return list;
}

function calculateOverviewStats(filteredList, fallbackApiStats = {}) {
  const presentCount = filteredList.filter(r => r.status === "Present" || r.status === "Late").length;
  const lateCount = filteredList.filter(r => r.isLate || r.status === "Late" || (r.lateMins && r.lateMins > 0)).length;
  const totalEmployees = state.employees.length || fallbackApiStats?.totalEmployees || 0;
  const absentCount = Math.max(0, totalEmployees - presentCount);
  return { totalEmployees, presentCount, lateCount, absentCount };
}

function renderOverview(records, stats) {
  state.records = records || [];
  $("#stat-employees").textContent = formatNumber(stats.totalEmployees);
  $("#stat-present").textContent = formatNumber(stats.presentCount);
  $("#stat-late").textContent = formatNumber(stats.lateCount);
  $("#stat-missing").textContent = formatNumber(stats.absentCount);
  $("#overview-count").textContent = `${formatNumber(state.records.length)} bản ghi`;

  $("#overview-table").innerHTML = state.records.length
    ? state.records.map(r => `
        <tr>
          <td class="person">${escapeHtml(r.employeeCode || getEmployeeCode(r.employeeId))} · ${escapeHtml(r.employeeName || getEmployeeName(r.employeeId))}</td>
          <td>${escapeHtml(getEmployeeDepartment(r.employeeId))}</td>
          <td>${formatDate(r.date)}</td>
          <td>${formatTime(r.timeIn)}</td>
          <td>${formatTime(r.timeOut)}</td>
          <td>${formatNumber(r.workHour)} giờ</td>
          <td>${r.lateMins ? `${formatNumber(r.lateMins)} phút` : "—"}</td>
          <td>${renderStatusPill(r.status)}</td>
        </tr>`).join("")
    : emptyRow(8);
}

async function searchOverview(forceRefresh = false) {
  clearError();

  if (!forceRefresh && localCache.isRecordsLoaded && localCache.records.length > 0) {
    const filtered = filterOverviewRecords(localCache.records);
    renderOverview(filtered, calculateOverviewStats(filtered));
    return;
  }

  try {
    const dateParam = encodeURIComponent($("#overview-date").value || today());
    const [records, apiStats] = await Promise.all([
      api("api/Attendance"),
      api(`api/attendance/analytics/overview?date=${dateParam}`).catch(() => ({}))
    ]);

    localCache.records = records || [];
    localCache.isRecordsLoaded = true;

    const filtered = filterOverviewRecords(localCache.records);
    renderOverview(filtered, calculateOverviewStats(filtered, apiStats));
  } catch (error) {
    showError(error);
  }
}

function exportOverviewCsv() {
  const headers = ["Employee code", "Employee name", "Department", "Date", "Time in", "Time out", "Hours", "Late minutes", "Status"];
  const rows = state.records.map(r => [
    r.employeeCode || getEmployeeCode(r.employeeId),
    r.employeeName || getEmployeeName(r.employeeId),
    getEmployeeDepartment(r.employeeId),
    r.date,
    r.timeIn,
    r.timeOut,
    r.workHour,
    r.lateMins,
    r.status
  ]);
  downloadCsv("attendance.csv", headers, rows);
}

/* =========================================================
 * 7. TRANG 2: CHẤM CÔNG TẠI QUẦY (CHECK-IN / CHECK-OUT)
 * ========================================================= */
function updateClock() {
  const now = new Date();
  $("#live-clock").textContent = now.toLocaleTimeString("vi-VN");
  $("#live-date").textContent = now.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

async function updateSelectedEmployee() {
  const employeeId = $("#checkin-employee").value;
  const stateEl = $("#checkin-state");
  $("#checkin-button").disabled = $("#checkout-button").disabled = !employeeId;

  if (!employeeId) {
    stateEl.textContent = "Chọn nhân viên để xem trạng thái chấm công hôm nay.";
    return;
  }

  let record = localCache.records.find(r => r.employeeId === employeeId && r.date === today());
  if (!record && !localCache.isRecordsLoaded) {
    try {
      const records = await api("api/Attendance");
      localCache.records = records || [];
      localCache.isRecordsLoaded = true;
      record = localCache.records.find(r => r.employeeId === employeeId && r.date === today());
    } catch (error) {
      showError(error);
    }
  }

  stateEl.dataset.recordId = record?.id || "";
  stateEl.dataset.record = record ? JSON.stringify(record) : "";

  if (!record) {
    stateEl.textContent = "Chưa có chấm công hôm nay. Chọn ca làm và thực hiện check-in.";
    $("#checkin-button").disabled = false;
    $("#checkout-button").disabled = true;
    return;
  }

  const checkedOut = Boolean(record.timeOut);
  const lateNote = record.lateMins ? ` · Trễ ${formatNumber(record.lateMins)} phút` : "";
  stateEl.innerHTML = `Check-in: <strong>${formatTime(record.timeIn)}</strong> · Check-out: <strong>${formatTime(record.timeOut)}</strong><br>Trạng thái: ${renderStatusPill(record.status)}${lateNote}`;
  $("#checkin-button").disabled = true;
  $("#checkout-button").disabled = checkedOut || !record.timeIn;
}

async function handleCheckIn() {
  const employeeId = $("#checkin-employee").value;
  const shift = state.shifts.find(s => s.id === $("#checkin-shift").value);
  if (!employeeId || !shift) {
    showToast("Chọn nhân viên và ca làm trước khi check-in.");
    return;
  }

  try {
    const timeIn = new Date().toTimeString().slice(0, 8);
    const minutesLate = Math.max(0, parseMinutes(timeIn) - parseMinutes(shift.startTime));
    const lateMins = minutesLate > 15 ? minutesLate : 0;

    const newRecord = await post("api/Attendance", {
      employeeId,
      shiftId: shift.id,
      date: today(),
      timeIn,
      status: lateMins ? "Late" : "Present",
      workHour: 0,
      lateMins,
      earlyLeaveMins: 0,
      otMins: 0,
      actualOTMins: 0,
      isLate: Boolean(lateMins),
      isEarlyLeave: false,
      checkInSource: "Kiosk/WebTerminal",
      note: lateMins ? `Đi trễ ${lateMins} phút` : "Đúng giờ"
    });

    if (newRecord) {
      localCache.records = [newRecord, ...localCache.records.filter(r => !(r.employeeId === employeeId && r.date === today()))];
    }

    showToast("Check-in thành công.");
    await updateSelectedEmployee();
    loadCheckinHistory(false);
    searchOverview(false);
  } catch (error) {
    showError(error);
  }
}

async function handleCheckOut() {
  const record = JSON.parse($("#checkin-state").dataset.record || "null");
  if (!record) return;

  const shift = state.shifts.find(s => s.id === record.shiftId);
  try {
    const timeOut = new Date().toTimeString().slice(0, 8);
    const start = parseMinutes(record.timeIn);
    const end = parseMinutes(timeOut);
    const shiftEnd = shift ? parseMinutes(shift.endTime) : end;

    const elapsed = end >= start ? end - start : end + 1440 - start;
    const breakMins = elapsed > 240 ? (shift?.breakMins ?? 60) : 0;
    const workHour = Math.max(0, Math.round((elapsed - breakMins) / 60 * 100) / 100);
    const minutesEarly = Math.max(0, shiftEnd - end);
    const earlyLeaveMins = minutesEarly > 15 ? minutesEarly : 0;

    const updated = await put(`api/Attendance/${record.id}`, {
      timeOut,
      workHour,
      earlyLeaveMins,
      isEarlyLeave: Boolean(earlyLeaveMins),
      status: "Present",
      checkOutSource: "Kiosk/WebTerminal",
      note: earlyLeaveMins ? `Về sớm ${earlyLeaveMins} phút` : "Hoàn thành ca"
    });

    const idx = localCache.records.findIndex(r => r.id === record.id);
    if (idx !== -1) {
      localCache.records[idx] = updated || {
        ...localCache.records[idx],
        timeOut,
        workHour,
        earlyLeaveMins,
        isEarlyLeave: Boolean(earlyLeaveMins),
        status: "Present"
      };
    }

    showToast("Check-out thành công.");
    await updateSelectedEmployee();
    loadCheckinHistory(false);
    searchOverview(false);
  } catch (error) {
    showError(error);
  }
}

function renderCheckinHistory(records) {
  const list = [...records].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 50);
  $("#checkin-history").innerHTML = list.length
    ? list.map(r => `
        <tr>
          <td>${formatDate(r.date)}</td>
          <td>${escapeHtml(r.employeeCode || getEmployeeCode(r.employeeId))}</td>
          <td>${escapeHtml(r.employeeName || getEmployeeName(r.employeeId))}</td>
          <td>${formatTime(r.timeIn)}</td>
          <td>${formatTime(r.timeOut)}</td>
          <td>${formatNumber(r.workHour)}</td>
          <td>${renderStatusPill(r.status)}</td>
        </tr>`).join("")
    : emptyRow(7);
}

async function loadCheckinHistory(forceRefresh = false) {
  if (!forceRefresh && localCache.isRecordsLoaded && localCache.records.length > 0) {
    renderCheckinHistory(localCache.records);
    return;
  }

  try {
    const items = await api("api/Attendance") || [];
    localCache.records = items;
    localCache.isRecordsLoaded = true;
    renderCheckinHistory(items);
  } catch (error) {
    showError(error);
  }
}

/* =========================================================
 * 8. TRANG 3: ĐƠN YÊU CẦU (NGHỈ PHÉP, OT, GIẢI TRÌNH)
 * ========================================================= */
async function submitLeaveForm(event) {
  event.preventDefault();
  const f = getFormValues(event.currentTarget);
  try {
    const created = await post("api/LeaveRequests", {
      employeeId: f.employeeId,
      leaveType: f.leaveType,
      startDate: f.startDate,
      endDate: f.endDate,
      totalDays: Number(f.totalDays),
      reason: f.reason.trim(),
      status: "Pending"
    });
    if (created) localCache.leaves.unshift(created);
    event.currentTarget.reset();
    showToast("Đã gửi đơn nghỉ phép.");
    loadRequestHistory(false);
  } catch (error) {
    showError(error);
  }
}

async function submitOvertimeForm(event) {
  event.preventDefault();
  const f = getFormValues(event.currentTarget);
  try {
    const created = await post("api/OTRequests", {
      employeeId: f.employeeId,
      date: f.date,
      startTime: f.startTime,
      endTime: f.endTime,
      plannedHours: Number(f.plannedHours),
      isUnplanned: event.currentTarget.elements.isUnplanned.checked,
      reason: f.reason || "",
      status: "Pending"
    });
    if (created) localCache.overtime.unshift(created);
    event.currentTarget.reset();
    showToast("Đã gửi đăng ký làm thêm giờ.");
    loadRequestHistory(false);
  } catch (error) {
    showError(error);
  }
}

async function submitExplanationForm(event) {
  event.preventDefault();
  const f = getFormValues(event.currentTarget);
  try {
    const created = await post("api/AttendanceExplanations", {
      employeeId: f.employeeId,
      date: f.date,
      explanationType: f.explanationType,
      reason: f.reason.trim(),
      requestedTimeIn: f.requestedTimeIn || null,
      requestedTimeOut: f.requestedTimeOut || null,
      status: "Pending"
    });
    if (created) localCache.explanations.unshift(created);
    event.currentTarget.reset();
    showToast("Đã gửi giải trình chấm công.");
    loadRequestHistory(false);
  } catch (error) {
    showError(error);
  }
}

function renderRequestHistory() {
  const rows = [
    ...(localCache.leaves || []).map(x => ({
      type: "Nghỉ phép",
      name: x.employeeName || getEmployeeName(x.employeeId),
      date: `${formatDate(x.startDate)} – ${formatDate(x.endDate)}`,
      detail: `${x.leaveType} · ${x.totalDays} ngày`,
      status: x.status,
      created: x.createdAt
    })),
    ...(localCache.overtime || []).map(x => ({
      type: "Làm thêm",
      name: getEmployeeName(x.employeeId),
      date: formatDate(x.date),
      detail: `${formatTime(x.startTime)}–${formatTime(x.endTime)} · ${x.plannedHours} giờ`,
      status: x.status,
      created: x.createdAt
    })),
    ...(localCache.explanations || []).map(x => ({
      type: "Giải trình",
      name: getEmployeeName(x.employeeId),
      date: formatDate(x.date),
      detail: x.explanationType,
      status: x.status,
      created: x.createdAt
    }))
  ].sort((a, b) => String(b.created).localeCompare(String(a.created)));

  $("#request-history-table").innerHTML = rows.length
    ? rows.map(x => `
        <tr>
          <td>${escapeHtml(x.type)}</td>
          <td class="person">${escapeHtml(x.name)}</td>
          <td>${escapeHtml(x.date)}</td>
          <td>${escapeHtml(x.detail)}</td>
          <td>${renderStatusPill(x.status)}</td>
          <td>${x.created ? new Date(x.created).toLocaleDateString("vi-VN") : "—"}</td>
        </tr>`).join("")
    : emptyRow(6);
}

async function loadRequestHistory(forceRefresh = false) {
  if (!forceRefresh && localCache.isRequestsLoaded) {
    renderRequestHistory();
    return;
  }

  try {
    const [leaves, overtime, explanations] = await Promise.all([
      api("api/LeaveRequests"),
      api("api/OTRequests"),
      api("api/AttendanceExplanations")
    ]);
    localCache.leaves = leaves || [];
    localCache.overtime = overtime || [];
    localCache.explanations = explanations || [];
    localCache.isRequestsLoaded = true;
    renderRequestHistory();
  } catch (error) {
    showError(error);
  }
}

/* =========================================================
 * 9. TRANG 4: PHÊ DUYỆT YÊU CẦU
 * ========================================================= */
async function loadApprovals(forceRefresh = false) {
  clearError();

  if (!forceRefresh && localCache.isRequestsLoaded) {
    state.explanations = localCache.explanations || [];
    state.overtime = localCache.overtime || [];
    renderApprovals();
    return;
  }

  try {
    const [explanations, overtime] = await Promise.all([
      api("api/AttendanceExplanations"),
      api("api/OTRequests")
    ]);
    localCache.explanations = explanations || [];
    localCache.overtime = overtime || [];
    localCache.isRequestsLoaded = true;
    state.explanations = localCache.explanations;
    state.overtime = localCache.overtime;
    renderApprovals();
  } catch (error) {
    showError(error);
  }
}

function renderApprovals() {
  const type = $("#approval-type").value;
  const status = $("#approval-status").value;
  const keyword = $("#approval-keyword").value.trim().toLocaleLowerCase("vi");

  let rows = [
    ...state.explanations.map(x => ({
      ...x,
      kind: "explanation",
      typeLabel: "Giải trình",
      detail: `${x.explanationType} · ${x.reason}`,
      name: getEmployeeName(x.employeeId),
      code: getEmployeeCode(x.employeeId)
    })),
    ...state.overtime.map(x => ({
      ...x,
      kind: "overtime",
      typeLabel: "Làm thêm",
      detail: `${formatTime(x.startTime)}–${formatTime(x.endTime)} · ${x.plannedHours} giờ · ${x.reason || ""}`,
      name: getEmployeeName(x.employeeId),
      code: getEmployeeCode(x.employeeId)
    }))
  ];

  rows = rows.filter(x =>
    (!type || x.kind === type) &&
    (!status || x.status === status) &&
    (!keyword || `${x.name} ${x.code}`.toLocaleLowerCase("vi").includes(keyword))
  );

  $("#approval-count").textContent = `${rows.length} đơn`;
  $("#approval-table").innerHTML = rows.length
    ? rows.map(x => `
        <tr>
          <td>${escapeHtml(x.typeLabel)}</td>
          <td class="person">${escapeHtml(x.code)} · ${escapeHtml(x.name)}</td>
          <td>${formatDate(x.date)}</td>
          <td title="${escapeHtml(x.detail)}">${escapeHtml(x.detail.length > 78 ? `${x.detail.slice(0, 75)}…` : x.detail)}</td>
          <td>${renderStatusPill(x.status)}</td>
          <td>${x.createdAt ? new Date(x.createdAt).toLocaleDateString("vi-VN") : "—"}</td>
          <td>
            <div class="actions">
              ${x.status === "Pending"
                ? `<button class="btn success" data-approve="${x.kind}:${x.id}">Duyệt</button><button class="btn danger" data-reject="${x.kind}:${x.id}">Từ chối</button>`
                : "—"}
            </div>
          </td>
        </tr>`).join("")
    : emptyRow(7);

  $$("[data-approve]").forEach(btn => btn.addEventListener("click", () => decideApproval(btn.dataset.approve, true)));
  $$("[data-reject]").forEach(btn => btn.addEventListener("click", () => {
    state.approvalSelection = btn.dataset.reject;
    $("#reject-reason").value = "";
    $("#reject-dialog").showModal();
  }));
}

async function decideApproval(key, approved, reason = "") {
  const [kind, id] = key.split(":");
  const body = {
    status: approved ? "Approved" : "Rejected",
    approvedBy: "Admin",
    approvedAt: new Date().toISOString(),
    rejectionReason: approved ? null : reason,
    updatedAt: new Date().toISOString()
  };

  try {
    await put(`api/${kind === "explanation" ? "AttendanceExplanations" : "OTRequests"}/${id}`, body);
    $("#reject-dialog").close();
    showToast(approved ? "Đã duyệt yêu cầu." : "Đã từ chối yêu cầu.");

    const cacheList = kind === "explanation" ? localCache.explanations : localCache.overtime;
    const item = cacheList.find(x => x.id === id);
    if (item) Object.assign(item, body);

    loadApprovals(false);
  } catch (error) {
    showError(error);
  }
}

function submitRejectForm(event) {
  event.preventDefault();
  const reason = $("#reject-reason").value.trim();
  if (!reason) {
    $("#reject-reason").focus();
    return;
  }
  decideApproval(state.approvalSelection, false, reason);
}

/* =========================================================
 * 10. TRANG 5: BÁO CÁO & KỲ CÔNG
 * ========================================================= */
function getSelectedMonth() {
  return $("#report-month").value || monthNow();
}

function getMonthRange(monthStr) {
  const [year, month] = monthStr.split("-").map(Number);
  return {
    year,
    month,
    startDate: `${monthStr}-01`,
    endDate: toLocalDateString(new Date(year, month, 0))
  };
}

async function getPeriods(year) {
  state.periods = await api(`api/Timesheets/periods?year=${year}`) || [];
  return state.periods;
}

function renderSummaries(summaries) {
  $("#summary-count").textContent = `${formatNumber(summaries.length)} nhân viên`;
  $("#summary-table").innerHTML = summaries.length
    ? summaries.map(x => `
        <tr>
          <td>${escapeHtml(x.employeeCode || getEmployeeCode(x.employeeId))}</td>
          <td class="person">${escapeHtml(x.employeeName || getEmployeeName(x.employeeId))}</td>
          <td>${formatNumber(x.standardWorkingDays)}</td>
          <td>${formatNumber(x.actualWorkingDays)}</td>
          <td>${formatNumber(x.totalWorkingHours)}</td>
          <td>${formatNumber(x.paidLeaveDays)}</td>
          <td>${formatNumber(x.unpaidLeaveDays)}</td>
          <td>${formatNumber(x.totalLateMinutes)} (${formatNumber(x.lateOccurrences)} lần)</td>
          <td>${formatNumber(x.otHours)}</td>
        </tr>`).join("")
    : emptyRow(9, "Chưa có summary kỳ công cho tháng đã chọn.");
}

function drawBars(targetSelector, items) {
  const max = Math.max(1, ...items.map(x => Number(x.value) || 0));
  $(targetSelector).innerHTML = items.length
    ? items.map(x => `
        <div class="bar-item">
          <span class="bar-value">${formatNumber(x.value)}</span>
          <div class="bar" style="height:${Math.max(3, (Number(x.value) || 0) / max * 100)}%"></div>
          <span class="bar-label" title="${escapeHtml(x.label)}">${escapeHtml(x.label)}</span>
        </div>`).join("")
    : `<span class="muted">Không có dữ liệu</span>`;
}

function renderCharts(weekly, departments) {
  drawBars("#weekly-chart", weekly.map(x => ({ label: x.name, value: x.present })));
  drawBars("#department-chart", departments.map(x => ({ label: x.name, value: x.presentCount })));
}

async function loadReport() {
  clearError();
  $("#report-month").value = getSelectedMonth();
  const range = getMonthRange(getSelectedMonth());
  $("#summary-table").innerHTML = emptyRow(9, "Đang tải báo cáo…");

  try {
    const [periods, weekly, departmentStats] = await Promise.all([
      getPeriods(range.year),
      api(`api/attendance/analytics/trends?month=${range.month}&year=${range.year}`),
      api(`api/attendance/analytics/departments?month=${range.month}&year=${range.year}`)
    ]);

    const period = periods.find(p => Number(p.year) === range.year && Number(p.month) === range.month) || null;
    state.currentPeriod = period;
    state.summaries = period ? (await api(`api/Timesheets/periods/${period.id}/summaries`) || []) : [];

    $("#report-status").textContent = period
      ? `Kỳ công ${period.name || `${range.month}/${range.year}`} · ${getStatusLabel(period.status)} · ${state.summaries.length} summary.`
      : "Chưa có kỳ công cho tháng này. Tạo summary để khởi tạo kỳ và tổng hợp từng nhân viên.";

    const isLocked = period && String(period.status).toLowerCase() === "locked";
    $("#report-lock").disabled = !period || isLocked;
    $("#report-generate").disabled = Boolean(isLocked);

    renderSummaries(state.summaries);
    renderCharts(weekly || [], departmentStats || []);
  } catch (error) {
    showError(error);
    $("#report-status").textContent = error.message;
  }
}

async function generateSummary() {
  clearError();
  const range = getMonthRange(getSelectedMonth());
  const button = $("#report-generate");
  button.disabled = true;
  $("#report-progress").style.width = "0%";

  try {
    const periods = await getPeriods(range.year);
    let period = periods.find(p => Number(p.month) === range.month && Number(p.year) === range.year);

    if (!period) {
      period = await post("api/Timesheets/periods", {
        name: `Tháng ${String(range.month).padStart(2, "0")}/${range.year}`,
        month: range.month,
        year: range.year,
        startDate: range.startDate,
        endDate: range.endDate
      });
    }

    if (String(period.status).toLowerCase() === "locked") {
      throw new Error("Kỳ công đã khóa, không thể tạo lại summary.");
    }

    state.currentPeriod = period;
    const employees = await fetchAllEmployees();
    let success = 0;
    let failures = 0;

    for (let i = 0; i < employees.length; i++) {
      try {
        await api(`api/Timesheets/periods/${period.id}/employees/${employees[i].employeeId}/calculate`, { method: "POST" });
        success++;
      } catch {
        failures++;
      }
      $("#report-progress").style.width = `${Math.round((i + 1) / Math.max(1, employees.length) * 100)}%`;
    }

    await loadReport();
    $("#report-status").textContent = `Đã tạo ${success}/${employees.length} summary${failures ? `; ${failures} nhân viên không xử lý được` : ""}.`;
    showToast(`Tạo summary hoàn tất: ${success}/${employees.length}.`);
  } catch (error) {
    showError(error);
    $("#report-status").textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

async function lockPeriod() {
  const period = state.currentPeriod;
  if (!period) {
    showToast("Chưa có kỳ công để khóa.");
    return;
  }
  if (!confirm(`Khóa kỳ công ${period.name || `${period.month}/${period.year}`}? Sau khi khóa sẽ không thể tạo lại summary.`)) {
    return;
  }

  try {
    const summaries = await api(`api/Timesheets/periods/${period.id}/summaries`);
    if (!summaries?.length) {
      showToast("Kỳ công chưa có summary; hãy tạo summary trước khi khóa.");
      return;
    }
    await api(`api/Timesheets/periods/${period.id}/lock?lockedBy=${encodeURIComponent("Admin")}`, { method: "PUT" });
    showToast("Đã khóa kỳ công.");
    await loadReport();
  } catch (error) {
    showError(error);
  }
}

function exportReportCsv() {
  const headers = ["Employee code", "Employee name", "Standard days", "Actual days", "Hours", "Paid leave", "Unpaid leave", "Late minutes", "Late occurrences", "OT hours"];
  const rows = state.summaries.map(x => [
    x.employeeCode || getEmployeeCode(x.employeeId),
    x.employeeName || getEmployeeName(x.employeeId),
    x.standardWorkingDays,
    x.actualWorkingDays,
    x.totalWorkingHours,
    x.paidLeaveDays,
    x.unpaidLeaveDays,
    x.totalLateMinutes,
    x.lateOccurrences,
    x.otHours
  ]);
  downloadCsv("timesheet-summary.csv", headers, rows);
}

/* =========================================================
 * 11. TRANG 6: CẤU HÌNH CHẤM CÔNG
 * ========================================================= */
const configMeta = {
  shifts: {
    endpoint: "WorkShifts",
    title: "ca làm việc",
    fields: [
      ["name", "Tên ca", "text", true],
      ["startTime", "Giờ bắt đầu", "time", true],
      ["endTime", "Giờ kết thúc", "time", true],
      ["breakMins", "Nghỉ giữa ca (phút)", "number", true],
      ["description", "Mô tả", "text", false],
      ["effectiveDate", "Ngày hiệu lực", "date", false],
      ["isActive", "Đang áp dụng", "checkbox", false]
    ]
  },
  rules: {
    endpoint: "AttendanceRules",
    title: "quy tắc chấm công",
    fields: [
      ["ruleName", "Tên quy tắc", "text", true],
      ["allowedLateMinutes", "Trễ cho phép (phút)", "number", true],
      ["allowedEarlyLeaveMinutes", "Về sớm cho phép (phút)", "number", true],
      ["maxViolationsPerMonth", "Vi phạm tối đa/tháng", "number", true],
      ["effectiveDate", "Ngày hiệu lực", "date", true],
      ["description", "Mô tả", "text", false],
      ["isActive", "Đang áp dụng", "checkbox", false]
    ]
  },
  "ot-rules": {
    endpoint: "OvertimeRules",
    title: "quy tắc OT",
    fields: [
      ["multiplier", "Hệ số OT chung", "number", true],
      ["maxHoursPerDay", "Tối đa giờ/ngày", "number", true],
      ["maxHoursPerMonth", "Tối đa giờ/tháng", "number", true],
      ["maxHoursPerYear", "Tối đa giờ/năm", "number", true],
      ["effectiveDate", "Ngày hiệu lực", "date", true],
      ["description", "Mô tả", "text", false],
      ["isActive", "Đang áp dụng", "checkbox", false]
    ]
  }
};

function renderConfigTable(items, key, buildColumns) {
  if (!items.length) return emptyRow(7);
  return items.map(x => `
    <tr>
      ${buildColumns(x)}
      <td><span class="pill ${x.isActive === false ? "" : "ok"}">${x.isActive === false ? "Ngưng áp dụng" : "Đang áp dụng"}</span></td>
      <td>
        <div class="actions">
          <button class="btn" data-edit="${key}:${x.id}">Sửa</button>
          <button class="btn danger" data-delete="${key}:${x.id}">Xóa</button>
        </div>
      </td>
    </tr>`).join("");
}

function renderConfig() {
  $("#config-shifts-table").innerHTML = renderConfigTable(state.config.shifts, "shifts", x => `
    <td class="person">${escapeHtml(x.name)}</td>
    <td>${formatTime(x.startTime)}</td>
    <td>${formatTime(x.endTime)}</td>
    <td>${formatNumber(x.breakMins)} phút</td>
    <td>${formatDate(x.effectiveDate)}</td>`);

  $("#config-rules-table").innerHTML = renderConfigTable(state.config.rules, "rules", x => `
    <td class="person">${escapeHtml(x.ruleName)}</td>
    <td>${formatNumber(x.allowedLateMinutes)} phút</td>
    <td>${formatNumber(x.allowedEarlyLeaveMinutes)} phút</td>
    <td>${formatNumber(x.maxViolationsPerMonth)}</td>
    <td>${formatDate(x.effectiveDate)}</td>`);

  $("#config-ot-rules-table").innerHTML = renderConfigTable(state.config["ot-rules"], "ot-rules", x => `
    <td>${formatNumber(x.multiplier)}×</td>
    <td>${formatNumber(x.maxHoursPerDay)} giờ</td>
    <td>${formatNumber(x.maxHoursPerMonth)} giờ</td>
    <td>${formatNumber(x.maxHoursPerYear)} giờ</td>
    <td>${formatDate(x.effectiveDate)}</td>`);

  $$("[data-edit]").forEach(btn => btn.addEventListener("click", () => openConfigForm(...btn.dataset.edit.split(":"))));
  $$("[data-delete]").forEach(btn => btn.addEventListener("click", () => deleteConfig(...btn.dataset.delete.split(":"))));
}

async function loadConfig() {
  try {
    for (const key of Object.keys(configMeta)) {
      state.config[key] = await api(`api/${configMeta[key].endpoint}`) || [];
    }
    renderConfig();

    if (state.config.shifts.length) {
      const chosen = $("#checkin-shift").value;
      $("#checkin-shift").innerHTML = `<option value="">Chọn ca</option>` + state.config.shifts
        .filter(x => x.isActive)
        .map(x => `<option value="${escapeHtml(x.id)}">${escapeHtml(x.name)} (${formatTime(x.startTime)}–${formatTime(x.endTime)})</option>`)
        .join("");
      if (chosen) $("#checkin-shift").value = chosen;
    }
  } catch (error) {
    showError(error);
  }
}

function getDefaultFieldValue(name) {
  const defaults = {
    effectiveDate: today(),
    isActive: true,
    multiplier: 1,
    maxHoursPerDay: 4,
    maxHoursPerMonth: 40,
    maxHoursPerYear: 200
  };
  return defaults[name] ?? "";
}

function openConfigForm(key, id = "") {
  const meta = configMeta[key];
  const existing = id ? state.config[key].find(x => x.id === id) : null;
  state.configSelection = { key, id, existing };

  $("#config-dialog-title").textContent = `${existing ? "Sửa" : "Thêm"} ${meta.title}`;
  $("#config-fields").innerHTML = meta.fields.map(([name, label, type, required]) => {
    const value = existing?.[name] ?? getDefaultFieldValue(name);
    let fieldHtml = "";

    if (type === "checkbox") {
      fieldHtml = `<label class="checkbox-label"><input name="${name}" type="checkbox" ${value ? "checked" : ""}> ${label}</label>`;
    } else {
      const displayVal = type === "time" ? (value ? formatTime(value) : "") : value;
      fieldHtml = `<input class="control" name="${name}" type="${type}" value="${escapeHtml(displayVal)}" ${required ? "required" : ""} ${type === "number" ? 'min="0"' : ""}>`;
    }

    return `<div class="field ${name === "description" ? "full" : ""}"><label>${label}</label>${fieldHtml}</div>`;
  }).join("");

  $("#config-dialog").showModal();
}

async function saveConfigForm(event) {
  if (event.submitter?.value !== "save") return;
  event.preventDefault();

  const { key, id, existing } = state.configSelection;
  const meta = configMeta[key];
  const form = event.currentTarget;
  const body = {};

  for (const [name, , type] of meta.fields) {
    const input = form.elements[name];
    body[name] = type === "checkbox"
      ? input.checked
      : type === "number"
        ? Number(input.value || 0)
        : (input.value || null);
  }

  body[existing ? "updatedBy" : "createdBy"] = "Admin";
  if (key === "ot-rules") body.dayType = "GENERAL";

  try {
    if (id) await put(`api/${meta.endpoint}/${id}`, body);
    else await post(`api/${meta.endpoint}`, body);

    $("#config-dialog").close();
    showToast("Đã lưu cấu hình.");
    await loadConfig();
    await loadShifts();
  } catch (error) {
    showError(error);
  }
}

async function deleteConfig(key, id) {
  const meta = configMeta[key];
  if (!confirm(`Xóa ${meta.title} này?`)) return;

  try {
    await api(`api/${meta.endpoint}/${id}`, { method: "DELETE" });
    showToast("Đã xóa cấu hình.");
    await loadConfig();
    await loadShifts();
  } catch (error) {
    showError(error);
  }
}

/* =========================================================
 * 12. GẮN SỰ KIỆN & KHỞI TẠO ỨNG DỤNG
 * ========================================================= */
function bindEvents() {
  // Điều hướng trang & tab
  $$(".nav-item").forEach(btn => btn.addEventListener("click", () => switchPage(btn.dataset.page)));
  $$("#request-tabs button").forEach(btn => btn.addEventListener("click", () => {
    switchSubTab($("#request-tabs"), "request", btn.dataset.sub);
    if (btn.dataset.sub === "history") loadRequestHistory();
  }));
  $$("#config-tabs button").forEach(btn => btn.addEventListener("click", () => switchSubTab($("#config-tabs"), "config", btn.dataset.sub)));

  // Tổng quan
  $("#overview-search").addEventListener("click", () => searchOverview(false));
  $("#overview-refresh").addEventListener("click", () => searchOverview(true));
  $("#overview-keyword").addEventListener("keydown", e => { if (e.key === "Enter") searchOverview(false); });
  $("#overview-export").addEventListener("click", exportOverviewCsv);

  // Chấm công tại quầy
  $("#checkin-employee").addEventListener("change", updateSelectedEmployee);
  $("#checkin-button").addEventListener("click", handleCheckIn);
  $("#checkout-button").addEventListener("click", handleCheckOut);
  $("#checkin-refresh").addEventListener("click", async () => {
    await loadShifts();
    await loadCheckinHistory(true);
    await updateSelectedEmployee();
  });

  // Đơn yêu cầu
  $("#leave-form").addEventListener("submit", submitLeaveForm);
  $("#overtime-form").addEventListener("submit", submitOvertimeForm);
  $("#explanation-form").addEventListener("submit", submitExplanationForm);
  $("#request-history-refresh").addEventListener("click", () => loadRequestHistory(true));

  // Phê duyệt
  $("#approval-refresh").addEventListener("click", () => loadApprovals(true));
  $("#approval-search").addEventListener("click", renderApprovals);
  $("#approval-status").addEventListener("change", renderApprovals);
  $("#approval-type").addEventListener("change", renderApprovals);
  $("#approval-keyword").addEventListener("input", renderApprovals);
  $("#reject-form").addEventListener("submit", submitRejectForm);

  // Báo cáo & kỳ công
  $("#report-load").addEventListener("click", loadReport);
  $("#report-generate").addEventListener("click", generateSummary);
  $("#report-lock").addEventListener("click", lockPeriod);
  $("#report-export").addEventListener("click", exportReportCsv);

  // Cấu hình
  $$("[data-config-add]").forEach(btn => btn.addEventListener("click", () => openConfigForm(btn.dataset.configAdd)));
  $("#config-form").addEventListener("submit", saveConfigForm);
  $("#config-refresh").addEventListener("click", loadConfig);
}

async function initialize() {
  $("#api-url-label").textContent = API_URL;
  $("#overview-date").value = today();
  $("#report-month").value = monthNow();

  for (const id of ["leave-form", "overtime-form", "explanation-form"]) {
    const form = $(`#${id}`);
    if (form.elements.startDate) form.elements.startDate.value = today();
    if (form.elements.endDate) form.elements.endDate.value = today();
    if (form.elements.date) form.elements.date.value = today();
  }

  bindEvents();
  setInterval(updateClock, 1000);
  updateClock();

  try {
    await Promise.all([loadEmployees(), loadDepartments(), loadShifts()]);
    await searchOverview();
    await loadCheckinHistory();
    await updateSelectedEmployee();
  } catch (error) {
    setApiStatus(false);
    showError(error);
  }
}

initialize();
