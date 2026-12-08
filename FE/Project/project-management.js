const API_BASE_URL = (
        window.PROJECT_API_BASE_URL || "http://localhost:5032"
      ).replace(/\/+$/, "");
      const pageNames = {
        projects: "Dự án",
        tasks: "Công việc",
        members: "Thành viên dự án",
        timesheets: "Bảng chấm công",
        costs: "Chi phí nhân công",
        reports: "Thống kê",
      };
      const main = document.getElementById("main-content");
      const projects = [];
      const tasks = [];
      const members = [];
      const projectRoles = [];
      const timesheets = [];
      const selectedTimesheetIds = new Set();
      let activePage = "projects";
      let modalMode = "project";
      let editingItem = null;
      let payrollRows = null;
      let employeeDirectory = new Map();
      let employeeDirectoryPromise = null;
      let employeeLookupItems = [];
      let employeeLookupResolve = null;
      let toastTimer;

      function escapeHtml(value) {
        return String(value ?? "").replace(
          /[&<>"']/g,
          (character) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#39;",
            })[character],
        );
      }
      function money(value) {
        return new Intl.NumberFormat("vi-VN").format(Number(value) || 0) + " ₫";
      }
      function dateValue(value) {
        return value ? String(value).slice(0, 10) : "";
      }
      function dateLabel(value) {
        const date = dateValue(value);
        if (!date) return "—";
        const [year, month, day] = date.split("-");
        return `${day}/${month}/${year}`;
      }
      function projectStatus(status) {
        const value = String(status || "")
          .trim()
          .toLowerCase();
        if (
          [
            "active",
            "in progress",
            "running",
            "đang chạy",
            "đang thực hiện",
          ].includes(value)
        )
          return "Đang thực hiện";
        if (["completed", "done", "hoàn thành"].includes(value))
          return "Hoàn thành";
        if (["on hold", "tạm dừng"].includes(value)) return "Tạm dừng";
        if (["cancelled", "canceled", "đã hủy"].includes(value))
          return "Đã hủy";
        return "Lập kế hoạch";
      }
      function taskStatus(status) {
        const value = String(status || "")
          .trim()
          .toLowerCase();
        if (["completed", "done", "hoàn thành"].includes(value))
          return "Hoàn thành";
        if (["in progress", "inprogress", "doing", "đang làm"].includes(value))
          return "Đang làm";
        if (["on hold", "tạm dừng"].includes(value)) return "Tạm dừng";
        return "Chưa bắt đầu";
      }
      function memberStatus(status) {
        const value = String(status || "")
          .trim()
          .toLowerCase();
        if (value === "active") return "Đang tham gia";
        if (value === "inactive") return "Ngừng tham gia";
        if (["on leave", "onleave"].includes(value)) return "Tạm nghỉ";
        return status || "—";
      }
      function isMemberProjectEditable(project) {
        return (
          project &&
          project.endDate &&
          !["completed", "cancelled", "canceled"].includes(
            String(project.apiStatus || "").toLowerCase(),
          )
        );
      }
      function sheetStatus(status) {
        const value = String(status || "")
          .trim()
          .toLowerCase();
        if (["approved", "đã duyệt"].includes(value)) return "Đã duyệt";
        if (["rejected", "từ chối"].includes(value)) return "Từ chối";
        return "Chờ duyệt";
      }
      function statusClass(status) {
        if (
          ["Đang thực hiện", "Đang làm", "Đã duyệt", "Đang tham gia"].includes(
            status,
          )
        )
          return "active";
        if (["Lập kế hoạch", "Chờ duyệt", "Cao"].includes(status))
          return "planning";
        if (
          [
            "Tạm dừng",
            "Từ chối",
            "Chưa bắt đầu",
            "Tạm nghỉ",
            "Ngừng tham gia",
          ].includes(status)
        )
          return "hold";
        return "done";
      }
      function badge(text, kind) {
        return `<span class="status ${kind}">${escapeHtml(text)}</span>`;
      }
      function heading(title, description, action = "") {
        return `<div class="page-heading"><div><h1>${title}</h1><p class="subtitle">${description}</p></div><div class="heading-actions"><button class="button" id="refresh-data">⟳ &nbsp; Tải lại</button>${action}</div></div><div id="data-message" class="connection-banner"></div>`;
      }
      async function apiRequest(path, options = {}) {
        const headers = new Headers(options.headers || {});
        if (options.body && !headers.has("Content-Type"))
          headers.set("Content-Type", "application/json");
        let response;
        try {
          response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers,
          });
        } catch (error) {
          throw new Error(
            `Không kết nối được Project API tại ${API_BASE_URL}. Hãy kiểm tra API và CORS. ${error.message}`,
          );
        }
        const text = response.status === 204 ? "" : await response.text();
        let data = null;
        if (text) {
          try {
            data = JSON.parse(text);
          } catch {
            data = text;
          }
        }
        if (!response.ok) {
          const detail =
            typeof data === "string"
              ? data
              : data?.message || data?.title || JSON.stringify(data);
          throw new Error(
            `HTTP ${response.status}: ${detail || response.statusText}`,
          );
        }
        return data;
      }
      function setConnection(state, text) {
        const label = document.getElementById("api-connection");
        label.className = `api-connection ${state}`;
        label.textContent = text;
      }
      function showDataError(message) {
        setConnection("offline", "API chưa kết nối");
        main.innerHTML = `${heading("Không tải được dữ liệu", "Trang cần kết nối Project API để đọc và ghi dữ liệu dự án.", '<button class="button primary" id="retry-data">Thử lại</button>')}
        <div class="connection-banner error">${escapeHtml(message)}</div>
        <section class="panel" style="margin-top:16px;padding:20px"><div class="panel-title">Cách kết nối</div><p class="subtitle">Chạy Project.API tại <code>${escapeHtml(API_BASE_URL)}</code> và mở file này qua VS Code Live Server (localhost), không mở trực tiếp bằng file://.</p></section>`;
        document
          .getElementById("retry-data")
          .addEventListener("click", refreshData);
      }
      function normalizeProject(project) {
        return {
          id: project.projectId,
          code: String(project.projectId || "")
            .replaceAll("-", "")
            .slice(0, 8)
            .toUpperCase(),
          name: project.projectName || "",
          description: project.description || "",
          startDate: dateValue(project.startDate),
          endDate: dateValue(project.endDate),
          apiStatus: project.status || "Planning",
          status: projectStatus(project.status),
          budget: Number(project.budget) || 0,
        };
      }
      function normalizeTask(task) {
        return {
          id: task.taskId,
          name: task.taskName || "",
          description: task.description || "",
          startDate: dateValue(task.startDate),
          dueDate: dateValue(task.dueDate),
          apiStatus: task.status || "Pending",
          status: taskStatus(task.status),
          priority: task.priority || "Medium",
          projectId: task.projectId,
        };
      }
      function normalizeTimesheet(sheet) {
        return {
          id: sheet.timesheetId,
          projectId: sheet.projectId,
          employeeId: sheet.employeeId,
          taskId: sheet.taskId,
          project: sheet.projectName || "—",
          task: sheet.taskName || "—",
          date: dateValue(sheet.workDate),
          hours: Number(sheet.hoursWorked) || 0,
          description: sheet.description || "",
          rejectReason: sheet.rejectReason || "",
          apiStatus: sheet.status || "Pending",
          status: sheetStatus(sheet.status),
        };
      }
      function normalizeMember(member) {
        return {
          id: member.projectMemberId,
          projectId: member.projectId,
          employeeId: member.employeeId,
          projectRoleId: member.projectRoleId,
          roleName: member.roleName || "—",
          joinDate: dateValue(member.joinDate),
          leaveDate: dateValue(member.leaveDate),
          apiStatus: member.status || "Active",
          status: memberStatus(member.status),
        };
      }
      function normalizeProjectRole(role) {
        return {
          id: role.projectRoleId,
          name: role.roleName || "",
          coefficient: Number(role.roleCoefficient) || 0,
        };
      }
      async function refreshData() {
        if (location.protocol === "file:") {
          showDataError(
            "Trình duyệt chặn kết nối API khi mở trang bằng file://. Hãy mở thư mục FE/Project bằng VS Code Live Server rồi truy cập địa chỉ localhost.",
          );
          return false;
        }
        setConnection("", "Đang kết nối API...");
        main.innerHTML = `${heading("Đang tải dữ liệu", "Đang đọc dữ liệu từ Project API...")}`;
        try {
          const [projectData, taskData, memberData, roleData, timesheetData] =
            await Promise.all([
              apiRequest("/api/Projects"),
              apiRequest("/api/Tasks"),
              apiRequest("/api/ProjectMembers"),
              apiRequest("/api/ProjectRoles"),
              apiRequest("/api/Timesheets"),
            ]);
          if (
            !Array.isArray(projectData) ||
            !Array.isArray(taskData) ||
            !Array.isArray(memberData) ||
            !Array.isArray(roleData) ||
            !Array.isArray(timesheetData)
          ) {
            throw new Error("Project API trả về dữ liệu không đúng định dạng.");
          }
          projects.splice(
            0,
            projects.length,
            ...projectData.map(normalizeProject),
          );
          tasks.splice(0, tasks.length, ...taskData.map(normalizeTask));
          members.splice(0, members.length, ...memberData.map(normalizeMember));
          projectRoles.splice(
            0,
            projectRoles.length,
            ...roleData.map(normalizeProjectRole),
          );
          timesheets.splice(
            0,
            timesheets.length,
            ...timesheetData.map(normalizeTimesheet),
          );
          payrollRows = null;
          setConnection("online", `Đã kết nối · ${API_BASE_URL}`);
          updateNavigationCounts();
          showPage(activePage);
          return true;
        } catch (error) {
          showDataError(error.message);
          return false;
        }
      }
      function updateNavigationCounts() {
        document.getElementById("project-count").textContent = projects.length;
        document.querySelector('[data-page="tasks"] .nav-count').textContent =
          tasks.length;
        document.querySelector('[data-page="members"] .nav-count').textContent =
          members.length;
        document.querySelector(
          '[data-page="timesheets"] .nav-count',
        ).textContent = timesheets.length;
      }
      function progressFor(projectId) {
        const projectTasks = tasks.filter(
          (task) => task.projectId === projectId,
        );
        if (!projectTasks.length) return 0;
        const completed = projectTasks.filter(
          (task) => task.status === "Hoàn thành",
        ).length;
        return Math.round((completed / projectTasks.length) * 100);
      }
      function projectRows(query = "", filter = "Tất cả trạng thái") {
        const lowered = query.toLocaleLowerCase("vi");
        const result = projects.filter(
          (project) =>
            (filter === "Tất cả trạng thái" || project.status === filter) &&
            `${project.code} ${project.name} ${project.description}`
              .toLocaleLowerCase("vi")
              .includes(lowered),
        );
        if (!result.length)
          return '<tr><td class="empty" colspan="8">Không tìm thấy dự án phù hợp.</td></tr>';
        return result
          .map((project) => {
            const progress = progressFor(project.id);
            return `<tr>
          <td><div class="project-name">${escapeHtml(project.name)}</div><div class="project-code">${escapeHtml(project.code)}</div></td>
          <td class="muted">${escapeHtml(project.description || "—")}</td>
          <td>${dateLabel(project.startDate)}</td><td>${dateLabel(project.endDate)}</td>
          <td>${badge(project.status, statusClass(project.status))}</td>
          <td class="progress-cell"><div class="progress-label"><span>Công việc hoàn thành</span><strong>${progress}%</strong></div><div class="progress"><span style="width:${progress}%"></span></div></td>
          <td>${money(project.budget)}</td>
          <td><button class="button small" data-project-action="edit" data-id="${escapeHtml(project.id)}">Sửa</button> <button class="button small" data-project-action="delete" data-id="${escapeHtml(project.id)}">Xóa</button></td>
        </tr>`;
          })
          .join("");
      }
      function renderProjects() {
        const active = projects.filter(
          (project) => project.status === "Đang thực hiện",
        ).length;
        const activeBudget = projects
          .filter(
            (project) =>
              project.status !== "Hoàn thành" && project.status !== "Đã hủy",
          )
          .reduce((sum, project) => sum + project.budget, 0);
        const openTasks = tasks.filter(
          (task) => task.status !== "Hoàn thành",
        ).length;
        const pendingSheets = timesheets.filter(
          (sheet) => sheet.status === "Chờ duyệt",
        ).length;
        main.innerHTML = `${heading("Quản lý dự án", "Dữ liệu dự án và công việc được tải trực tiếp từ Project API.", '<button class="button" id="export-button">⇩ &nbsp; Xuất CSV</button><button class="button primary" id="new-project">＋ &nbsp; Tạo dự án</button>')}
        <section class="metrics">
          <div class="metric"><div class="metric-top">Tổng số dự án <span class="metric-symbol">▦</span></div><div class="metric-value">${projects.length}</div><div class="metric-note">${active} dự án đang thực hiện</div></div>
          <div class="metric"><div class="metric-top">Công việc chưa hoàn thành <span class="metric-symbol">☷</span></div><div class="metric-value">${openTasks}</div><div class="metric-note">Theo dữ liệu công việc hiện có</div></div>
          <div class="metric"><div class="metric-top">Chờ duyệt bảng chấm công <span class="metric-symbol">◷</span></div><div class="metric-value">${pendingSheets}</div><div class="metric-note">Đọc từ API bảng chấm công</div></div>
          <div class="metric"><div class="metric-top">Ngân sách dự án mở <span class="metric-symbol">₫</span></div><div class="metric-value" style="font-size:20px">${money(activeBudget)}</div><div class="metric-note">Tổng ngân sách trên cơ sở dữ liệu</div></div>
        </section>
        <section class="panel">
          <div class="panel-header"><div><div class="panel-title">Danh sách dự án</div><div class="panel-subtitle">Thông tin và tiến độ công việc trong các dự án</div></div>
            <div class="filters"><input id="project-search" class="search" type="search" placeholder="⌕  Tìm tên, mã dự án..." aria-label="Tìm dự án"><select id="project-filter" class="filter" aria-label="Lọc trạng thái"><option>Tất cả trạng thái</option><option>Đang thực hiện</option><option>Lập kế hoạch</option><option>Tạm dừng</option><option>Hoàn thành</option><option>Đã hủy</option></select></div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>TÊN DỰ ÁN</th><th>MÔ TẢ</th><th>NGÀY BẮT ĐẦU</th><th>NGÀY KẾT THÚC</th><th>TRẠNG THÁI</th><th>TIẾN ĐỘ CÔNG VIỆC</th><th>NGÂN SÁCH</th><th>THAO TÁC</th></tr></thead><tbody id="projects-body">${projectRows()}</tbody></table></div>
          <div class="panel-footer"><span id="project-summary">Hiển thị ${projects.length} dự án</span><span>Tiến độ được tính từ công việc đã hoàn thành.</span></div>
        </section>
        <div class="lower-grid">
          <section class="panel"><div class="panel-header"><div><div class="panel-title">Công việc cần theo dõi</div><div class="panel-subtitle">Đầu việc chưa hoàn thành từ API dự án</div></div><button class="button small" data-go="tasks">Xem tất cả</button></div><div class="task-list">${dashboardTasks()}</div></section>
          <section class="panel"><div class="panel-header"><div><div class="panel-title">Tình hình cơ sở dữ liệu</div><div class="panel-subtitle">Tổng hợp dữ liệu hiện tại</div></div></div>
            <div class="activity-item"><span class="activity-dot"></span><div class="activity-text"><strong>${projects.length}</strong> dự án đã tải từ cơ sở dữ liệu</div></div>
            <div class="activity-item"><span class="activity-dot" style="background:#2a9d72"></span><div class="activity-text"><strong>${tasks.length}</strong> công việc đã tải từ cơ sở dữ liệu</div></div>
            <div class="activity-item"><span class="activity-dot" style="background:#d59a38"></span><div class="activity-text"><strong>${timesheets.length}</strong> bảng chấm công đã tải từ cơ sở dữ liệu</div></div>
          </section>
        </div>`;
        bindRefresh();
        document
          .getElementById("new-project")
          .addEventListener("click", () => openProjectModal());
        document
          .getElementById("export-button")
          .addEventListener("click", exportProjects);
        document
          .getElementById("project-search")
          .addEventListener("input", updateProjectTable);
        document
          .getElementById("project-filter")
          .addEventListener("change", updateProjectTable);
        document
          .getElementById("projects-body")
          .addEventListener("click", handleProjectAction);
        main
          .querySelectorAll("[data-go]")
          .forEach((button) =>
            button.addEventListener("click", () => showPage(button.dataset.go)),
          );
      }
      async function loadEmployeeDirectory() {
        if (!employeeDirectoryPromise) {
          employeeDirectoryPromise = (async () => {
            const employees = [];
            let pageNumber = 1;
            let total = Number.POSITIVE_INFINITY;
            while (employees.length < total) {
              const page = await apiRequest(
                `/api/employees?page=${pageNumber}&pageSize=100`,
              );
              if (
                !Array.isArray(page?.items) ||
                !Number.isFinite(Number(page.total))
              ) {
                throw new Error(
                  "HR API trả về danh bạ nhân viên không đúng định dạng.",
                );
              }
              employees.push(...page.items);
              total = Number(page.total);
              if (!page.items.length) break;
              pageNumber += 1;
            }
            employeeDirectory = new Map(
              employees.map((employee) => [
                employee.employeeId,
                {
                  code: employee.employeeCode || "",
                  name: employee.fullName || "",
                },
              ]),
            );
            return employeeDirectory;
          })().catch((error) => {
            employeeDirectoryPromise = null;
            throw error;
          });
        }
        return employeeDirectoryPromise;
      }
      function renderMembers(query = "", projectFilter = "") {
        const editableProjects = projects.filter(isMemberProjectEditable);
        const projectOptions = projects
          .map(
            (project) =>
              `<option value="${escapeHtml(project.id)}"${project.id === projectFilter ? " selected" : ""}>${escapeHtml(project.name)}</option>`,
          )
          .join("");
        const activeMembers = members.filter(
          (member) => String(member.apiStatus).toLowerCase() === "active",
        ).length;
        main.innerHTML = `${heading("Thành viên dự án", "Xem và cập nhật thành viên, vai trò và thời gian tham gia.", '<button class="button primary" id="member-add">＋ &nbsp; Thêm thành viên</button>')}
        <section class="metrics" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="metric"><div class="metric-top">Tổng thành viên <span class="metric-symbol">♙</span></div><div class="metric-value">${members.length}</div><div class="metric-note">Trên tất cả dự án</div></div><div class="metric"><div class="metric-top">Đang tham gia <span class="metric-symbol">✓</span></div><div class="metric-value">${activeMembers}</div><div class="metric-note">Trạng thái đang tham gia</div></div></section>
        <section class="panel"><div class="panel-header"><div><div class="panel-title">Danh sách thành viên</div><div class="panel-subtitle">${members.length} thành viên trên ${projects.length} dự án</div></div><div class="filters"><input class="search" id="member-search" placeholder="⌕  Tìm nhân viên, vai trò..."><select class="filter" id="member-project-filter"><option value="">Tất cả dự án</option>${projectOptions}</select></div></div>
        <div id="member-directory-message" class="connection-banner"></div><div class="table-wrap"><table><thead><tr><th>NHÂN VIÊN</th><th>DỰ ÁN</th><th>VAI TRÒ</th><th>NGÀY THAM GIA</th><th>NGÀY KẾT THÚC</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody id="members-body"></tbody></table></div><div class="panel-footer"><span id="member-summary"></span><span>Thêm thành viên yêu cầu nhân viên còn hoạt động và dự án có ngày kết thúc.</span></div></section>`;
        bindRefresh();
        const searchInput = document.getElementById("member-search");
        const projectFilterInput = document.getElementById(
          "member-project-filter",
        );
        const updateTable = () => {
          const search = searchInput.value.trim().toLocaleLowerCase("vi");
          const selectedProject = projectFilterInput.value;
          const filtered = members.filter((member) => {
            const employee = employeeDirectory.get(member.employeeId);
            return (
              (!selectedProject || member.projectId === selectedProject) &&
              `${employee?.name || ""} ${employee?.code || ""} ${member.employeeId} ${projectName(member.projectId)} ${member.roleName} ${member.status}`
                .toLocaleLowerCase("vi")
                .includes(search)
            );
          });
          document.getElementById("members-body").innerHTML =
            memberRows(filtered);
          document.getElementById("member-summary").textContent =
            `Hiển thị ${filtered.length} / ${members.length} thành viên`;
        };
        document
          .getElementById("member-add")
          .addEventListener("click", () => openMemberModal());
        searchInput.addEventListener("input", updateTable);
        projectFilterInput.addEventListener("change", updateTable);
        document
          .getElementById("members-body")
          .addEventListener("click", handleMemberAction);
        updateTable();
        loadEmployeeDirectory()
          .then(() => {
            if (activePage === "members") updateTable();
          })
          .catch((error) => {
            const message = document.getElementById("member-directory-message");
            if (activePage === "members" && message) {
              message.className = "connection-banner error";
              message.textContent = `${error.message} Danh sách vẫn hiển thị bằng ID nhân viên.`;
            }
          });
      }
      function memberRows(rows) {
        if (!rows.length)
          return '<tr><td class="empty" colspan="7">Không tìm thấy thành viên phù hợp.</td></tr>';
        return rows
          .map((member) => {
            const employee = employeeDirectory.get(member.employeeId);
            const fallbackId = String(member.employeeId || "")
              .replaceAll("-", "")
              .slice(0, 8)
              .toUpperCase();
            const project = projects.find(
              (item) => item.id === member.projectId,
            );
            const canEdit = isMemberProjectEditable(project);
            return `<tr>
          <td><div class="project-name">${escapeHtml(employee?.name || `Nhân viên ${fallbackId}`)}</div><div class="project-code">${escapeHtml(employee?.code || `ID ${fallbackId}`)}</div></td>
          <td>${escapeHtml(project?.name || "Dự án không tồn tại")}</td><td>${escapeHtml(member.roleName)}</td>
          <td>${dateLabel(member.joinDate)}</td><td>${dateLabel(member.leaveDate)}</td><td>${badge(member.status, statusClass(member.status))}</td>
          <td>${canEdit ? `<button class="button small" data-member-action="edit" data-id="${escapeHtml(member.id)}">Sửa</button>` : '<span class="muted">Dự án đã khóa</span>'}</td>
        </tr>`;
          })
          .join("");
      }
      async function handleMemberAction(event) {
        const button = event.target.closest("[data-member-action]");
        if (!button) return;
        const member = members.find((item) => item.id === button.dataset.id);
        if (member) openMemberModal(member);
      }
      function dashboardTasks() {
        const openTasks = tasks
          .filter((task) => task.status !== "Hoàn thành")
          .slice(0, 4);
        if (!openTasks.length)
          return '<div class="empty">Không có công việc đang mở.</div>';
        return openTasks
          .map(
            (task) =>
              `<div class="task-row"><span class="check"></span><span class="task-title">${escapeHtml(task.name)}<div class="task-meta">${escapeHtml(projectName(task.projectId))}</div></span><span class="due">${dateLabel(task.dueDate)}</span></div>`,
          )
          .join("");
      }
      function updateProjectTable() {
        const query = document.getElementById("project-search").value;
        const filter = document.getElementById("project-filter").value;
        const count = projects.filter(
          (project) =>
            (filter === "Tất cả trạng thái" || project.status === filter) &&
            `${project.code} ${project.name} ${project.description}`
              .toLocaleLowerCase("vi")
              .includes(query.toLocaleLowerCase("vi")),
        ).length;
        document.getElementById("projects-body").innerHTML = projectRows(
          query,
          filter,
        );
        document.getElementById("project-summary").textContent =
          `Hiển thị ${count} / ${projects.length} dự án`;
      }
      async function handleProjectAction(event) {
        const button = event.target.closest("[data-project-action]");
        if (!button) return;
        const project = projects.find((item) => item.id === button.dataset.id);
        if (!project) return;
        if (button.dataset.projectAction === "edit") {
          openProjectModal(project);
          return;
        }
        if (!confirm(`Xóa dự án "${project.name}" khỏi cơ sở dữ liệu?`)) return;
        try {
          await apiRequest(`/api/Projects/${encodeURIComponent(project.id)}`, {
            method: "DELETE",
          });
          const refreshed = await refreshData();
          showToast(
            refreshed
              ? "Đã xóa dự án."
              : "Đã xóa nhưng không tải lại được dữ liệu; hãy thử tải lại.",
            !refreshed,
          );
        } catch (error) {
          showToast(error.message, true);
        }
      }
      function taskRows(rows) {
        if (!rows.length)
          return '<tr><td class="empty" colspan="7">Không tìm thấy công việc phù hợp.</td></tr>';
        return rows
          .map(
            (task) => `<tr>
        <td><div class="project-name">${escapeHtml(task.name)}</div><div class="project-code">ID ${escapeHtml(String(task.id).slice(0, 8).toUpperCase())}</div></td>
        <td>${escapeHtml(projectName(task.projectId))}</td><td>${dateLabel(task.startDate)}</td><td>${dateLabel(task.dueDate)}</td>
        <td>${badge(priorityLabel(task.priority), task.priority === "High" ? "planning" : "hold")}</td>
        <td>${badge(task.status, statusClass(task.status))}</td>
        <td><button class="button small" data-task-action="edit" data-id="${escapeHtml(task.id)}">Sửa</button> <button class="button small" data-task-action="delete" data-id="${escapeHtml(task.id)}">Xóa</button></td>
      </tr>`,
          )
          .join("");
      }
      function renderTasks(query = "", projectId = "") {
        const lowered = query.toLocaleLowerCase("vi");
        const rows = tasks.filter(
          (task) =>
            (!projectId || task.projectId === projectId) &&
            `${task.name} ${projectName(task.projectId)}`
              .toLocaleLowerCase("vi")
              .includes(lowered),
        );
        main.innerHTML = `${heading("Quản lý công việc", "Thêm, sửa và xóa công việc trực tiếp qua API dự án.", '<button class="button primary" id="task-add">＋ &nbsp; Tạo công việc</button>')}
        <section class="panel"><div class="panel-header"><div><div class="panel-title">Danh sách công việc</div><div class="panel-subtitle">${rows.length} / ${tasks.length} công việc</div></div><div class="filters"><input class="search" id="task-search" placeholder="⌕  Tìm công việc..."><select class="filter" id="task-project-filter"><option value="">Tất cả dự án</option>${projects.map((project) => `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`).join("")}</select></div></div>
        <div class="table-wrap"><table><thead><tr><th>CÔNG VIỆC</th><th>DỰ ÁN</th><th>NGÀY BẮT ĐẦU</th><th>HẠN HOÀN THÀNH</th><th>ƯU TIÊN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody id="tasks-body">${taskRows(rows)}</tbody></table></div><div class="panel-footer"><span id="task-summary">Hiển thị ${rows.length} / ${tasks.length} công việc</span><span>Công việc được lưu trực tiếp vào cơ sở dữ liệu qua API.</span></div></section>`;
        bindRefresh();
        document
          .getElementById("task-add")
          .addEventListener("click", () => openTaskModal());
        const update = () =>
          renderTasks(
            document.getElementById("task-search").value,
            document.getElementById("task-project-filter").value,
          );
        document
          .getElementById("task-search")
          .addEventListener("input", (event) => {
            const filter = document.getElementById("task-project-filter").value;
            const found = tasks.filter(
              (task) =>
                (!filter || task.projectId === filter) &&
                `${task.name} ${projectName(task.projectId)}`
                  .toLocaleLowerCase("vi")
                  .includes(event.target.value.toLocaleLowerCase("vi")),
            );
            document.getElementById("tasks-body").innerHTML = taskRows(found);
            document.getElementById("task-summary").textContent =
              `Hiển thị ${found.length} / ${tasks.length} công việc`;
          });
        document
          .getElementById("task-project-filter")
          .addEventListener("change", update);
        document
          .getElementById("tasks-body")
          .addEventListener("click", handleTaskAction);
      }
      async function handleTaskAction(event) {
        const button = event.target.closest("[data-task-action]");
        if (!button) return;
        const task = tasks.find((item) => item.id === button.dataset.id);
        if (!task) return;
        if (button.dataset.taskAction === "edit") {
          openTaskModal(task);
          return;
        }
        if (!confirm(`Xóa công việc "${task.name}" khỏi cơ sở dữ liệu?`)) return;
        try {
          await apiRequest(`/api/Tasks/${encodeURIComponent(task.id)}`, {
            method: "DELETE",
          });
          await refreshData();
          showToast("Đã xóa công việc.");
        } catch (error) {
          showToast(error.message, true);
        }
      }
      function sheetRows(rows) {
        if (!rows.length)
          return '<tr><td class="empty" colspan="8">Không có bảng chấm công phù hợp.</td></tr>';
        return rows
          .map((sheet) => {
            const kind = statusClass(sheet.status);
            const initials = String(sheet.employeeId)
              .replaceAll("-", "")
              .slice(0, 2)
              .toUpperCase();
            const selection =
              sheet.status === "Chờ duyệt"
                ? `<input type="checkbox" data-sheet-select data-id="${escapeHtml(sheet.id)}" aria-label="Chọn bảng chấm công của ${escapeHtml(initials)}" ${selectedTimesheetIds.has(sheet.id) ? "checked" : ""}>`
                : "";
            const action =
              sheet.status === "Chờ duyệt"
                ? `<button class="button small" data-sheet-action="approve" data-id="${escapeHtml(sheet.id)}">Duyệt</button> <button class="button small" data-sheet-action="reject" data-id="${escapeHtml(sheet.id)}">Từ chối</button>`
                : '<span class="muted">—</span>';
            return `<tr><td>${selection}</td><td><div class="owner"><span class="avatar">${escapeHtml(initials)}</span><strong>${escapeHtml(initials)}-${escapeHtml(String(sheet.employeeId).slice(0, 8))}</strong></div></td>
          <td>${escapeHtml(sheet.project)}</td><td>${escapeHtml(sheet.task)}</td><td>${dateLabel(sheet.date)}</td><td>${sheet.hours} giờ</td><td>${badge(sheet.status, kind)}</td><td>${action}</td></tr>`;
          })
          .join("");
      }
      function renderTimesheets(query = "", filter = "") {
        selectedTimesheetIds.clear();
        const lowered = query.toLocaleLowerCase("vi");
        const rows = timesheets.filter(
          (sheet) =>
            (!filter || sheet.status === filter) &&
            `${sheet.employeeId} ${sheet.project} ${sheet.task}`
              .toLocaleLowerCase("vi")
              .includes(lowered),
        );
        const pending = timesheets.filter(
          (sheet) => sheet.status === "Chờ duyệt",
        ).length;
        const approved = timesheets.filter(
          (sheet) => sheet.status === "Đã duyệt",
        ).length;
        const totalHours = timesheets.reduce(
          (sum, sheet) => sum + sheet.hours,
          0,
        );
        main.innerHTML = `${heading("Bảng chấm công", "Bảng chấm công và trạng thái phê duyệt được đọc từ API dự án.", '<button class="button" id="timesheet-export">⇩ &nbsp; Xuất CSV</button>')}
        <section class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="metric"><div class="metric-top">Chờ duyệt <span class="metric-symbol">◷</span></div><div class="metric-value">${pending}</div><div class="metric-note">Trạng thái từ cơ sở dữ liệu</div></div><div class="metric"><div class="metric-top">Đã duyệt <span class="metric-symbol">✓</span></div><div class="metric-value">${approved}</div><div class="metric-note">Trạng thái từ cơ sở dữ liệu</div></div><div class="metric"><div class="metric-top">Tổng giờ khai báo <span class="metric-symbol">◴</span></div><div class="metric-value">${totalHours}<span style="font-size:13px;font-weight:500"> giờ</span></div><div class="metric-note">Tổng số ${timesheets.length} bảng chấm công</div></div></section>
        <section class="panel"><div class="panel-header"><div><div class="panel-title">Danh sách timesheet</div><div class="panel-subtitle">${rows.length} / ${timesheets.length} khai báo</div></div><div class="filters"><button class="button primary" id="sheet-bulk-approve" disabled>Duyệt đã chọn (0)</button><input class="search" id="sheet-search" placeholder="⌕  Tìm nhân viên, dự án..."><select class="filter" id="sheet-filter"><option value="">Tất cả trạng thái</option><option>Chờ duyệt</option><option>Đã duyệt</option><option>Từ chối</option></select></div></div>
        <div class="table-wrap"><table><thead><tr><th><input type="checkbox" id="sheet-select-all" aria-label="Chọn tất cả timesheet đang hiển thị"></th><th>NHÂN VIÊN (ID)</th><th>DỰ ÁN</th><th>CÔNG VIỆC</th><th>NGÀY LÀM</th><th>SỐ GIỜ</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody id="sheets-body">${sheetRows(rows)}</tbody></table></div><div class="panel-footer"><span id="sheet-summary">Hiển thị ${rows.length} / ${timesheets.length} timesheet</span><span>Chỉ timesheet chờ duyệt mới có thể chọn. Duyệt hàng loạt tối đa 100 dòng/lần.</span></div></section>`;
        bindRefresh();
        let visibleRows = rows;
        const syncSelection = () => {
          const count = selectedTimesheetIds.size;
          const approveButton = document.getElementById("sheet-bulk-approve");
          approveButton.disabled = count === 0;
          approveButton.textContent = `Duyệt đã chọn (${count})`;
          const selectableRows = visibleRows.filter(
            (sheet) => sheet.status === "Chờ duyệt",
          );
          const selectedVisible = selectableRows.filter((sheet) =>
            selectedTimesheetIds.has(sheet.id),
          ).length;
          const selectAll = document.getElementById("sheet-select-all");
          selectAll.disabled = selectableRows.length === 0;
          selectAll.checked =
            selectableRows.length > 0 &&
            selectedVisible === selectableRows.length;
          selectAll.indeterminate =
            selectedVisible > 0 && selectedVisible < selectableRows.length;
        };
        const update = () => {
          const search = document
            .getElementById("sheet-search")
            .value.toLocaleLowerCase("vi");
          const status = document.getElementById("sheet-filter").value;
          visibleRows = timesheets.filter(
            (sheet) =>
              (!status || sheet.status === status) &&
              `${sheet.employeeId} ${sheet.project} ${sheet.task}`
                .toLocaleLowerCase("vi")
                .includes(search),
          );
          document.getElementById("sheets-body").innerHTML =
            sheetRows(visibleRows);
          document.getElementById("sheet-summary").textContent =
            `Hiển thị ${visibleRows.length} / ${timesheets.length} bảng chấm công`;
          syncSelection();
        };
        const updateAndClearSelection = () => {
          selectedTimesheetIds.clear();
          update();
        };
        document
          .getElementById("sheet-search")
          .addEventListener("input", updateAndClearSelection);
        document
          .getElementById("sheet-filter")
          .addEventListener("change", updateAndClearSelection);
        document
          .getElementById("sheet-select-all")
          .addEventListener("change", (event) => {
            visibleRows
              .filter((sheet) => sheet.status === "Chờ duyệt")
              .forEach((sheet) => {
                if (event.target.checked) selectedTimesheetIds.add(sheet.id);
                else selectedTimesheetIds.delete(sheet.id);
              });
            document.getElementById("sheets-body").innerHTML =
              sheetRows(visibleRows);
            syncSelection();
          });
        document
          .getElementById("sheets-body")
          .addEventListener("change", (event) => {
            const checkbox = event.target.closest("[data-sheet-select]");
            if (!checkbox) return;
            if (checkbox.checked) selectedTimesheetIds.add(checkbox.dataset.id);
            else selectedTimesheetIds.delete(checkbox.dataset.id);
            syncSelection();
          });
        document
          .getElementById("sheet-bulk-approve")
          .addEventListener("click", handleBulkApproveTimesheets);
        document
          .getElementById("timesheet-export")
          .addEventListener("click", () =>
            exportCsv(
              "timesheets.csv",
              [
                "Nhân viên ID",
                "Dự án",
                "Công việc",
                "Ngày làm",
                "Số giờ",
                "Trạng thái",
              ],
              timesheets.map((sheet) => [
                sheet.employeeId,
                sheet.project,
                sheet.task,
                dateLabel(sheet.date),
                sheet.hours,
                sheet.apiStatus,
              ]),
            ),
          );
        document
          .getElementById("sheets-body")
          .addEventListener("click", handleTimesheetAction);
      }
      async function handleBulkApproveTimesheets() {
        const timesheetIds = [...selectedTimesheetIds];
        if (!timesheetIds.length) return;
        if (timesheetIds.length > 100) {
          showToast("Bạn chỉ có thể duyệt tối đa 100 bảng chấm công mỗi lần.", true);
          return;
        }
        if (!confirm(`Duyệt ${timesheetIds.length} bảng chấm công đã chọn?`)) return;
        const approverId = await chooseApproverFromDirectory();
        if (!approverId) return;
        const button = document.getElementById("sheet-bulk-approve");
        button.disabled = true;
        try {
          const result = await apiRequest(
            "/api/Timesheets/review/bulk-approve",
            {
              method: "PUT",
              body: JSON.stringify({ timesheetIds, approvedBy: approverId }),
            },
          );
          if (!Array.isArray(result?.results)) {
            throw new Error("Project API trả về kết quả duyệt không hợp lệ.");
          }
          const succeeded = result.results.filter(
            (item) => item.succeeded,
          ).length;
          const failed = result.results.length - succeeded;
          const refreshed = await refreshData();
          const failures = [
            ...new Set(
              result.results
                .filter((item) => !item.succeeded && item.message)
                .map((item) => item.message),
            ),
          ];
          if (!refreshed) {
            showToast(
              `Đã ghi kết quả duyệt (${succeeded} thành công, ${failed} thất bại) nhưng không tải lại được dữ liệu.`,
              true,
            );
          } else if (failed) {
            showToast(
              `Duyệt xong ${succeeded}/${result.results.length}. ${failures.slice(0, 2).join(" ")}`,
              true,
            );
          } else {
            showToast(`Đã duyệt ${succeeded} bảng chấm công.`);
          }
        } catch (error) {
          showToast(error.message, true);
          button.disabled = selectedTimesheetIds.size === 0;
        }
      }
      async function handleTimesheetAction(event) {
        const button = event.target.closest("[data-sheet-action]");
        if (!button) return;
        const sheet = timesheets.find((item) => item.id === button.dataset.id);
        if (!sheet) return;
        const approverId = await chooseApproverFromDirectory();
        if (!approverId) return;
        let reason = "";
        if (button.dataset.sheetAction === "reject") {
          reason = prompt("Nhập lý do từ chối (bắt buộc):")?.trim() || "";
          if (!reason) return;
        }
        try {
          const approved = button.dataset.sheetAction === "approve";
          const query = new URLSearchParams({
            approved: String(approved),
            approvedBy: approverId,
          });
          if (!approved) query.set("reason", reason);
          await apiRequest(
            `/api/Timesheets/${encodeURIComponent(sheet.id)}/review?${query}`,
            {
              method: "PUT",
              body: "{}",
            },
          );
          const refreshed = await refreshData();
          showToast(
            refreshed
              ? approved
                ? "Đã duyệt bảng chấm công trong cơ sở dữ liệu."
                : "Đã từ chối bảng chấm công trong cơ sở dữ liệu."
              : "Đã ghi thay đổi nhưng không tải lại được dữ liệu; hãy thử tải lại.",
            !refreshed,
          );
        } catch (error) {
          showToast(error.message, true);
        }
      }
      async function resolveEmployeeId(identifier) {
        if (/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(identifier)) {
          const employee = await apiRequest(
            `/api/employees/${encodeURIComponent(identifier)}`,
          );
          return employee.employeeId;
        }
        const page = await apiRequest(
          `/api/employees?keyword=${encodeURIComponent(identifier)}&page=1&pageSize=100`,
        );
        const matches = (page.items || []).filter(
          (employee) =>
            employee.employeeCode?.toLowerCase() === identifier.toLowerCase() ||
            employee.fullName?.toLowerCase() === identifier.toLowerCase() ||
            employee.employeeId?.toLowerCase() === identifier.toLowerCase(),
        );
        if (matches.length !== 1)
          throw new Error(
            matches.length
              ? "Tìm thấy nhiều nhân viên trùng khớp; hãy nhập ID nhân viên."
              : "Không tìm thấy nhân viên đang hoạt động.",
          );
        return matches[0].employeeId;
      }
      async function renderCosts() {
        main.innerHTML = `${heading("Chi phí nhân công", "Chi phí được tính từ bảng chấm công đã duyệt trong API dự án.")}<section class="panel"><div class="empty">Đang tải chi phí tiền lương...</div></section>`;
        bindRefresh();
        try {
          if (!payrollRows) {
            const today = new Date().toISOString().slice(0, 10);
            const fromDate = `${today.slice(0, 4)}-01-01`;
            payrollRows = await apiRequest(
              `/api/PayrollData?fromDate=${fromDate}&toDate=${today}`,
            );
            if (!Array.isArray(payrollRows))
              throw new Error(
                "API tiền lương trả về dữ liệu không đúng định dạng.",
              );
          }
          const totals = new Map();
          for (const row of payrollRows) {
            const current = totals.get(row.projectId) || {
              amount: 0,
              hours: 0,
            };
            current.amount += Number(row.totalProjectIncome) || 0;
            current.hours += Number(row.hoursWorked) || 0;
            totals.set(row.projectId, current);
          }
          const totalCost = [...totals.values()].reduce(
            (sum, row) => sum + row.amount,
            0,
          );
          const totalHours = [...totals.values()].reduce(
            (sum, row) => sum + row.hours,
            0,
          );
          const totalBudget = projects.reduce(
            (sum, project) => sum + project.budget,
            0,
          );
          main.innerHTML = `${heading("Chi phí nhân công", "Chi phí lấy từ dữ liệu tiền lương đã duyệt trong cơ sở dữ liệu.", '<button class="button" id="cost-export">⇩ &nbsp; Xuất CSV</button>')}
          <section class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="metric"><div class="metric-top">Chi phí nhân công từ đầu năm <span class="metric-symbol">₫</span></div><div class="metric-value" style="font-size:21px">${money(totalCost)}</div><div class="metric-note">Bảng chấm công đã duyệt</div></div><div class="metric"><div class="metric-top">Tổng giờ đã duyệt <span class="metric-symbol">◷</span></div><div class="metric-value">${totalHours}<span style="font-size:13px;font-weight:500"> giờ</span></div><div class="metric-note">${payrollRows.length} dòng dữ liệu tiền lương</div></div><div class="metric"><div class="metric-top">Ngân sách còn lại <span class="metric-symbol">◫</span></div><div class="metric-value" style="font-size:21px">${money(totalBudget - totalCost)}</div><div class="metric-note">Ngân sách dự án trừ chi phí đã duyệt</div></div></section>
          <section class="panel"><div class="panel-header"><div><div class="panel-title">Ngân sách theo dự án</div><div class="panel-subtitle">Số liệu thực từ API dự án, kỳ từ ${dateLabel(`${new Date().getFullYear()}-01-01`)} đến ${dateLabel(new Date().toISOString())}</div></div><input id="cost-search" class="search" placeholder="⌕  Tìm dự án..."></div><div class="table-wrap"><table><thead><tr><th>DỰ ÁN</th><th>NGÂN SÁCH</th><th>CHI PHÍ NHÂN CÔNG</th><th>NGÂN SÁCH CÒN LẠI</th><th>SỬ DỤNG</th></tr></thead><tbody id="cost-body">${costRows(totals)}</tbody></table></div><div class="panel-footer"><span>Đơn vị tiền tệ: VND</span><span>Chi phí tính từ hệ số và đơn giá tiền lương.</span></div></section>`;
          bindRefresh();
          document
            .getElementById("cost-search")
            .addEventListener("input", (event) => {
              document.getElementById("cost-body").innerHTML = costRows(
                totals,
                event.target.value,
              );
            });
          document.getElementById("cost-export").addEventListener("click", () =>
            exportCsv(
              "chi-phi-du-an.csv",
              ["Dự án", "Ngân sách", "Chi phí đã duyệt", "Còn lại"],
              projects.map((project) => {
                const total = totals.get(project.id)?.amount || 0;
                return [
                  project.name,
                  project.budget,
                  total,
                  project.budget - total,
                ];
              }),
            ),
          );
        } catch (error) {
          const message = `<div class="connection-banner error">${escapeHtml(error.message)}</div>`;
          main.insertAdjacentHTML("beforeend", message);
        }
      }
      function costRows(totals, query = "") {
        const filtered = projects.filter((project) =>
          project.name
            .toLocaleLowerCase("vi")
            .includes(query.toLocaleLowerCase("vi")),
        );
        if (!filtered.length)
          return '<tr><td class="empty" colspan="5">Không tìm thấy dự án.</td></tr>';
        return filtered
          .map((project) => {
            const cost = totals.get(project.id)?.amount || 0;
            const utilization =
              project.budget > 0
                ? Math.round((cost / project.budget) * 100)
                : 0;
            return `<tr><td><div class="project-name">${escapeHtml(project.name)}</div><div class="project-code">${escapeHtml(project.code)}</div></td><td>${money(project.budget)}</td><td>${money(cost)}</td><td>${money(project.budget - cost)}</td><td class="progress-cell"><div class="progress-label"><strong>${utilization}%</strong></div><div class="progress"><span style="width:${Math.max(0, Math.min(100, utilization))}%"></span></div></td></tr>`;
          })
          .join("");
      }
      function renderReports() {
        const completeProjects = projects.filter(
          (project) => project.status === "Hoàn thành",
        ).length;
        const completedTasks = tasks.filter(
          (task) => task.status === "Hoàn thành",
        ).length;
        const pending = timesheets.filter(
          (sheet) => sheet.status === "Chờ duyệt",
        ).length;
        const avgProgress = projects.length
          ? Math.round(
              projects.reduce(
                (sum, project) => sum + progressFor(project.id),
                0,
              ) / projects.length,
            )
          : 0;
        const statuses = [
          "Đang thực hiện",
          "Lập kế hoạch",
          "Tạm dừng",
          "Hoàn thành",
          "Đã hủy",
        ];
        main.innerHTML = `${heading("Thống kê dự án", "Các chỉ số được tổng hợp từ dữ liệu dự án, công việc và bảng chấm công.")}<section class="metrics">
          <div class="metric"><div class="metric-top">Dự án hoàn thành <span class="metric-symbol">✓</span></div><div class="metric-value">${completeProjects}</div><div class="metric-note">Trên ${projects.length} dự án</div></div>
          <div class="metric"><div class="metric-top">Công việc hoàn thành <span class="metric-symbol">☷</span></div><div class="metric-value">${completedTasks}<span style="font-size:14px"> / ${tasks.length}</span></div><div class="metric-note">Trên toàn bộ dự án</div></div>
          <div class="metric"><div class="metric-top">Tiến độ công việc trung bình <span class="metric-symbol">◴</span></div><div class="metric-value">${avgProgress}<span style="font-size:14px">%</span></div><div class="metric-note">Tính từ công việc hoàn thành</div></div>
          <div class="metric"><div class="metric-top">Bảng chấm công chờ duyệt <span class="metric-symbol">◷</span></div><div class="metric-value">${pending}</div><div class="metric-note">Trạng thái từ cơ sở dữ liệu</div></div>
        </section><div class="report-grid">
          <section class="report-card"><h3>Trạng thái dự án</h3>${statuses
            .map((status) => {
              const count = projects.filter(
                (project) => project.status === status,
              ).length;
              const width = projects.length
                ? Math.max(count ? 7 : 0, (count / projects.length) * 100)
                : 0;
              return `<div class="bar-row"><span>${status}</span><div class="progress"><span style="width:${width}%"></span></div><strong>${count}</strong></div>`;
            })
            .join("")}</section>
          <section class="report-card"><h3>Tiến độ công việc theo dự án</h3>${
            projects.length
              ? projects
                  .slice(0, 8)
                  .map((project) => {
                    const progress = progressFor(project.id);
                    return `<div class="bar-row"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(project.name)}</span><div class="progress"><span style="width:${progress}%"></span></div><strong>${progress}%</strong></div>`;
                  })
                  .join("")
              : '<div class="empty">Chưa có dự án.</div>'
          }</section>
          <section class="report-card"><h3>Tổng ngân sách dự án</h3><div class="budget-summary"><strong>${money(projects.reduce((sum, project) => sum + project.budget, 0))}</strong></div><div style="margin-top:25px;padding-top:14px;border-top:1px solid var(--line);color:var(--muted);font-size:11px">Dữ liệu được đọc trực tiếp từ Project API.</div></section>
        </div>`;
        bindRefresh();
      }
      function showPage(page) {
        activePage = page;
        document
          .querySelectorAll(".nav button[data-page]")
          .forEach((button) =>
            button.classList.toggle("active", button.dataset.page === page),
          );
        document.getElementById("breadcrumb").textContent = pageNames[page];
        if (page === "projects") renderProjects();
        else if (page === "tasks") renderTasks();
        else if (page === "members") renderMembers();
        else if (page === "timesheets") renderTimesheets();
        else if (page === "costs") renderCosts();
        else renderReports();
      }
      function bindRefresh() {
        const button = document.getElementById("refresh-data");
        if (button) button.addEventListener("click", refreshData);
      }
      function projectName(projectId) {
        return (
          projects.find((project) => project.id === projectId)?.name ||
          "Dự án không tồn tại"
        );
      }
      function priorityLabel(priority) {
        return (
          { High: "Cao", Medium: "Trung bình", Low: "Thấp" }[priority] ||
          priority ||
          "—"
        );
      }
      function field(
        name,
        label,
        type,
        value = "",
        required = false,
        extra = "",
      ) {
        const requiredAttr = required ? " required" : "";
        if (type === "textarea")
          return `<div class="field full"><label for="${name}">${label}</label><textarea id="${name}" name="${name}"${requiredAttr}>${escapeHtml(value)}</textarea></div>`;
        return `<div class="field${extra.includes("full") ? " full" : ""}"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" value="${escapeHtml(value)}"${requiredAttr} ${extra}></div>`;
      }
      function employeeIdentifierField(value = "") {
        return `<div class="field"><label for="employeeIdentifier">Mã hoặc ID nhân viên *</label><div class="employee-input-with-action"><input id="employeeIdentifier" name="employeeIdentifier" type="text" value="${escapeHtml(value)}" required autocomplete="off" placeholder="Ví dụ: NV001 hoặc GUID"><button class="button" type="button" id="employee-lookup-open" aria-label="Chọn nhân viên" title="Chọn nhân viên">⋯</button></div></div>`;
      }
      function renderEmployeeLookup(query = "") {
        const search = query.trim().toLocaleLowerCase("vi");
        const filtered = employeeLookupItems.filter((employee) =>
          `${employee.name} ${employee.code} ${employee.id}`
            .toLocaleLowerCase("vi")
            .includes(search),
        );
        document.getElementById("employee-lookup-body").innerHTML =
          filtered.length
            ? filtered
                .map(
                  (employee) =>
                    `<tr><td>${escapeHtml(employee.name || "—")}</td><td>${escapeHtml(employee.code || "—")}</td><td>${escapeHtml(employee.id)}</td><td><button class="button small" type="button" data-pick-employee="${escapeHtml(employee.id)}">Chọn</button></td></tr>`,
                )
                .join("")
            : '<tr><td class="empty" colspan="4">Không tìm thấy nhân viên phù hợp.</td></tr>';
        document.getElementById("employee-lookup-summary").textContent =
          `Hiển thị ${filtered.length} / ${employeeLookupItems.length} nhân viên`;
      }
      async function openEmployeePicker(
        onSelect = null,
        title = "Chọn nhân viên",
      ) {
        const lookupModal = document.getElementById("employee-lookup-modal");
        employeeLookupResolve = onSelect;
        document.getElementById("employee-lookup-title").textContent = title;
        lookupModal.classList.add("open");
        document.getElementById("employee-lookup-body").innerHTML =
          '<tr><td class="empty" colspan="4">Đang tải danh bạ nhân viên...</td></tr>';
        document.getElementById("employee-lookup-summary").textContent = "";
        try {
          const directory = await loadEmployeeDirectory();
          if (!lookupModal.classList.contains("open")) return;
          employeeLookupItems = Array.from(directory, ([id, employee]) => ({
            id,
            code: employee.code,
            name: employee.name,
          })).sort((left, right) => left.name.localeCompare(right.name, "vi"));
          const searchInput = document.getElementById("employee-lookup-search");
          searchInput.value = "";
          renderEmployeeLookup();
          searchInput.focus();
        } catch (error) {
          closeEmployeePicker();
          showToast(error.message || "Không thể tải danh bạ nhân viên.", true);
        }
      }
      function chooseApproverFromDirectory() {
        return new Promise((resolve) =>
          openEmployeePicker(resolve, "Chọn người phê duyệt"),
        );
      }
      function closeEmployeePicker() {
        document
          .getElementById("employee-lookup-modal")
          .classList.remove("open");
        const resolve = employeeLookupResolve;
        employeeLookupResolve = null;
        if (resolve) resolve(null);
      }
      function pickEmployee(employeeId) {
        const resolve = employeeLookupResolve;
        employeeLookupResolve = null;
        closeEmployeePicker();
        if (resolve) {
          resolve(employeeId);
          return;
        }
        const employeeInput = document.getElementById("employeeIdentifier");
        if (employeeInput) {
          employeeInput.value = employeeId;
          employeeInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      function selectField(name, label, value, options, full = false) {
        return `<div class="field${full ? " full" : ""}"><label for="${name}">${label}</label><select id="${name}" name="${name}" required>${options.map((option) => `<option value="${escapeHtml(option.value)}"${option.value === value ? " selected" : ""}>${escapeHtml(option.label)}</option>`).join("")}</select></div>`;
      }
      function openProjectModal(project = null) {
        modalMode = "project";
        editingItem = project;
        document.getElementById("modal-title").textContent = project
          ? "Cập nhật dự án"
          : "Tạo dự án mới";
        document.getElementById("modal-submit").textContent = project
          ? "Lưu thay đổi"
          : "Tạo dự án";
        const statuses = [
          "Planning",
          "Active",
          "In Progress",
          "Completed",
          "On Hold",
        ];
        document.getElementById("modal-fields").innerHTML =
          field(
            "projectName",
            "Tên dự án *",
            "text",
            project?.name || "",
            true,
            'maxlength="200" class="text-field"',
          ) +
          field(
            "description",
            "Mô tả",
            "textarea",
            project?.description || "",
          ) +
          field(
            "startDate",
            "Ngày bắt đầu *",
            "date",
            project?.startDate || new Date().toISOString().slice(0, 10),
            true,
          ) +
          field(
            "endDate",
            "Ngày kết thúc *",
            "date",
            project?.endDate || "",
            true,
          ) +
          selectField(
            "status",
            "Trạng thái",
            project?.apiStatus || "Planning",
            statuses.map((status) => ({
              value: status,
              label: projectStatus(status),
            })),
          ) +
          field(
            "budget",
            "Ngân sách (₫)",
            "number",
            project?.budget ?? 0,
            true,
            'min="0" step="1"',
          );
        document.getElementById("project-modal").classList.add("open");
        document.getElementById("projectName").focus();
      }
      function openTaskModal(task = null) {
        if (!projects.length) {
          showToast("Cần tạo ít nhất một dự án trước khi thêm công việc.", true);
          return;
        }
        modalMode = "task";
        editingItem = task;
        document.getElementById("modal-title").textContent = task
          ? "Cập nhật công việc"
          : "Tạo công việc";
        document.getElementById("modal-submit").textContent = task
          ? "Lưu thay đổi"
          : "Tạo công việc";
        const projectOptions = projects.map((project) => ({
          value: project.id,
          label: project.name,
        }));
        const statuses = [
          { value: "Pending", label: "Chưa bắt đầu" },
          { value: "In Progress", label: "Đang làm" },
          { value: "Completed", label: "Hoàn thành" },
          { value: "On Hold", label: "Tạm dừng" },
        ];
        const priorities = [
          { value: "High", label: "Cao" },
          { value: "Medium", label: "Trung bình" },
          { value: "Low", label: "Thấp" },
        ];
        document.getElementById("modal-fields").innerHTML =
          field(
            "taskName",
            "Tên công việc *",
            "text",
            task?.name || "",
            true,
            'maxlength="200"',
          ) +
          selectField(
            "projectId",
            "Dự án *",
            task?.projectId || projects[0].id,
            projectOptions,
            true,
          ) +
          field("description", "Mô tả", "textarea", task?.description || "") +
          field(
            "startDate",
            "Ngày bắt đầu *",
            "date",
            task?.startDate || new Date().toISOString().slice(0, 10),
            true,
          ) +
          field("dueDate", "Hạn hoàn thành", "date", task?.dueDate || "") +
          selectField(
            "status",
            "Trạng thái",
            task?.apiStatus || "Pending",
            statuses,
          ) +
          selectField(
            "priority",
            "Ưu tiên",
            task?.priority || "Medium",
            priorities,
          );
        document.getElementById("project-modal").classList.add("open");
        document.getElementById("taskName").focus();
      }
      function openMemberModal(member = null) {
        const editableProjects = projects.filter(isMemberProjectEditable);
        if (!editableProjects.length) {
          showToast(
            "Cần có dự án chưa hoàn thành và đã khai báo ngày kết thúc để quản lý thành viên.",
            true,
          );
          return;
        }
        const currentProject = projects.find(
          (project) => project.id === member?.projectId,
        );
        if (member && !isMemberProjectEditable(currentProject)) {
          showToast("Không thể sửa thành viên của dự án đã khóa.", true);
          return;
        }
        const defaultProject = currentProject || editableProjects[0];
        const matchingRole = projectRoles.find(
          (role) =>
            role.name.toLowerCase() ===
            String(member?.roleName || "").toLowerCase(),
        );
        modalMode = "member";
        editingItem = member;
        document.getElementById("modal-title").textContent = member
          ? "Sửa thành viên dự án"
          : "Thêm thành viên dự án";
        document.getElementById("modal-submit").textContent = member
          ? "Lưu thay đổi"
          : "Thêm thành viên";
        document.getElementById("modal-fields").innerHTML =
          selectField(
            "memberProjectId",
            "Dự án *",
            defaultProject.id,
            editableProjects.map((project) => ({
              value: project.id,
              label: project.name,
            })),
            true,
          ) +
          employeeIdentifierField(member?.employeeId || "") +
          field(
            "memberRoleName",
            "Vai trò dự án *",
            "text",
            member?.roleName === "—" ? "" : member?.roleName || "",
            true,
            'list="project-role-options" maxlength="100" placeholder="Chọn hoặc nhập vai trò"',
          ) +
          `<datalist id="project-role-options">${projectRoles.map((role) => `<option value="${escapeHtml(role.name)}"></option>`).join("")}</datalist>` +
          field(
            "memberRoleCoefficient",
            "Hệ số vai trò *",
            "number",
            matchingRole?.coefficient ?? 1,
            false,
            'min="0" max="9.9999" step="0.0001"',
          ) +
          field(
            "memberJoinDate",
            "Ngày tham gia *",
            "date",
            member?.joinDate || new Date().toISOString().slice(0, 10),
            true,
          ) +
          field(
            "memberLeaveDate",
            "Ngày kết thúc *",
            "date",
            member?.leaveDate || defaultProject.endDate,
            true,
          ) +
          field(
            "memberHourlyRate",
            member
              ? "Đơn giá theo giờ mới (để trống nếu không đổi)"
              : "Đơn giá theo giờ (₫/giờ) *",
            "number",
            "",
            !member,
            'min="0.01" step="0.01" placeholder="Ví dụ: 150000"',
          ) +
          field(
            "memberHourlyRateEffectiveFrom",
            "Ngày áp dụng đơn giá theo giờ *",
            "date",
            member?.joinDate || new Date().toISOString().slice(0, 10),
            false,
          ) +
          selectField(
            "memberStatus",
            "Trạng thái",
            member?.apiStatus || "Active",
            [
              { value: "Active", label: "Đang tham gia" },
              { value: "Inactive", label: "Ngừng tham gia" },
              { value: "On Leave", label: "Tạm nghỉ" },
            ],
          );
        const roleInput = document.getElementById("memberRoleName");
        const coefficientInput = document.getElementById(
          "memberRoleCoefficient",
        );
        const updateRoleCoefficient = () => {
          const existingRole = projectRoles.some(
            (role) =>
              role.name.toLowerCase() === roleInput.value.trim().toLowerCase(),
          );
          coefficientInput.closest(".field").style.display = existingRole
            ? "none"
            : "grid";
          coefficientInput.required = !existingRole;
        };
        roleInput.addEventListener("input", updateRoleCoefficient);
        updateRoleCoefficient();
        const hourlyRateInput = document.getElementById("memberHourlyRate");
        const hourlyRateDateInput = document.getElementById(
          "memberHourlyRateEffectiveFrom",
        );
        const updateHourlyRateFields = () => {
          const hasNewRate = hourlyRateInput.value.trim() !== "";
          const effectiveDateField = hourlyRateDateInput.closest(".field");
          effectiveDateField.style.display =
            member && hasNewRate ? "grid" : "none";
          hourlyRateDateInput.required = Boolean(member && hasNewRate);
        };
        hourlyRateInput.addEventListener("input", updateHourlyRateFields);
        updateHourlyRateFields();
        document
          .getElementById("memberProjectId")
          .addEventListener("change", (event) => {
            const selectedProject = projects.find(
              (project) => project.id === event.target.value,
            );
            const joinDate = document.getElementById("memberJoinDate");
            const leaveDate = document.getElementById("memberLeaveDate");
            joinDate.max = selectedProject?.endDate || "";
            leaveDate.max = selectedProject?.endDate || "";
            if (
              selectedProject?.endDate &&
              leaveDate.value > selectedProject.endDate
            ) {
              leaveDate.value = selectedProject.endDate;
            }
          });
        const memberProjectSelect = document.getElementById("memberProjectId");
        const initialProject = projects.find(
          (project) => project.id === memberProjectSelect.value,
        );
        document.getElementById("memberJoinDate").max =
          initialProject?.endDate || "";
        document.getElementById("memberLeaveDate").max =
          initialProject?.endDate || "";
        document.getElementById("project-modal").classList.add("open");
        document
          .getElementById("employee-lookup-open")
          .addEventListener("click", () => openEmployeePicker());
        document.getElementById("memberProjectId").focus();
      }
      function closeModal() {
        closeEmployeePicker();
        document.getElementById("project-modal").classList.remove("open");
        document.getElementById("project-form").reset();
        editingItem = null;
      }
      async function saveModal(event) {
        event.preventDefault();
        const values = Object.fromEntries(
          new FormData(event.currentTarget).entries(),
        );
        try {
          if (modalMode === "project") {
            if (values.endDate < values.startDate)
              throw new Error("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.");
            const payload = {
              projectName: String(values.projectName).trim(),
              description: String(values.description || "").trim() || null,
              startDate: values.startDate,
              endDate: values.endDate,
              status: values.status,
              budget: Number(values.budget),
            };
            const path = editingItem
              ? `/api/Projects/${encodeURIComponent(editingItem.id)}`
              : "/api/Projects";
            await apiRequest(path, {
              method: editingItem ? "PUT" : "POST",
              body: JSON.stringify(payload),
            });
          } else if (modalMode === "task") {
            if (values.dueDate && values.dueDate < values.startDate)
              throw new Error(
                "Hạn hoàn thành phải bằng hoặc sau ngày bắt đầu.",
              );
            const payload = {
              taskName: String(values.taskName).trim(),
              description: String(values.description || "").trim() || null,
              startDate: `${values.startDate}T00:00:00`,
              dueDate: values.dueDate ? `${values.dueDate}T00:00:00` : null,
              status: values.status,
              priority: values.priority,
              projectId: values.projectId,
            };
            const path = editingItem
              ? `/api/Tasks/${encodeURIComponent(editingItem.id)}`
              : "/api/Tasks";
            await apiRequest(path, {
              method: editingItem ? "PUT" : "POST",
              body: JSON.stringify(payload),
            });
          } else {
            const project = projects.find(
              (item) => item.id === values.memberProjectId,
            );
            if (!isMemberProjectEditable(project)) {
              throw new Error(
                "Chỉ có thể thêm hoặc sửa thành viên trong dự án chưa hoàn thành và có ngày kết thúc.",
              );
            }
            if (
              values.memberJoinDate > values.memberLeaveDate ||
              values.memberJoinDate > project.endDate ||
              values.memberLeaveDate > project.endDate
            ) {
              throw new Error(
                "Ngày tham gia/kết thúc phải hợp lệ và không vượt quá ngày kết thúc dự án.",
              );
            }
            const roleName = String(values.memberRoleName || "").trim();
            if (!roleName)
              throw new Error("Vui lòng nhập vai trò của thành viên.");
            const role = projectRoles.find(
              (item) => item.name.toLowerCase() === roleName.toLowerCase(),
            );
            const coefficient = Number(values.memberRoleCoefficient);
            if (
              !role &&
              (!Number.isFinite(coefficient) ||
                coefficient < 0 ||
                coefficient > 9.9999)
            ) {
              throw new Error(
                "Hệ số vai trò mới phải nằm trong khoảng 0 đến 9.9999.",
              );
            }
            const employeeId = await resolveEmployeeId(
              String(values.employeeIdentifier || "").trim(),
            );
            const hourlyRateText = String(values.memberHourlyRate || "").trim();
            const hourlyRate =
              hourlyRateText === "" ? null : Number(hourlyRateText);
            if (hourlyRate === null && !editingItem) {
              throw new Error("Vui lòng nhập đơn giá theo giờ cho thành viên.");
            }
            if (
              hourlyRate !== null &&
              (!Number.isFinite(hourlyRate) || hourlyRate <= 0)
            ) {
              throw new Error("Đơn giá theo giờ phải là số lớn hơn 0.");
            }
            if (
              editingItem &&
              hourlyRate !== null &&
              (values.memberHourlyRateEffectiveFrom < values.memberJoinDate ||
                values.memberHourlyRateEffectiveFrom > values.memberLeaveDate)
            ) {
              throw new Error(
                "Ngày áp dụng đơn giá theo giờ phải nằm trong thời gian tham gia dự án.",
              );
            }
            const payload = {
              projectId: values.memberProjectId,
              employeeId,
              projectRoleId: role?.id || "00000000-0000-0000-0000-000000000000",
              projectRoleName: roleName,
              newRoleCoefficient: role ? null : coefficient,
              joinDate: `${values.memberJoinDate}T00:00:00`,
              leaveDate: `${values.memberLeaveDate}T00:00:00`,
              status: values.memberStatus,
              initialHourlyRate: hourlyRate,
              hourlyRateEffectiveFrom:
                editingItem && hourlyRate !== null
                  ? `${values.memberHourlyRateEffectiveFrom}T00:00:00`
                  : null,
            };
            const path = editingItem
              ? `/api/ProjectMembers/${encodeURIComponent(editingItem.id)}`
              : "/api/ProjectMembers";
            await apiRequest(path, {
              method: editingItem ? "PUT" : "POST",
              body: JSON.stringify(payload),
            });
          }
          const savedMode = modalMode;
          const wasEditing = Boolean(editingItem);
          closeModal();
          const refreshed = await refreshData();
          showToast(
            refreshed
              ? savedMode === "project"
                ? "Đã lưu dự án vào cơ sở dữ liệu."
                : savedMode === "task"
                  ? "Đã lưu công việc vào cơ sở dữ liệu."
                  : wasEditing
                    ? "Đã cập nhật thành viên dự án."
                    : "Đã thêm thành viên vào dự án."
              : "Đã ghi thay đổi nhưng không tải lại được dữ liệu; hãy thử tải lại.",
            !refreshed,
          );
        } catch (error) {
          showToast(error.message, true);
        }
      }
      function showToast(message, isError = false) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.style.borderColor = isError ? "#efcaca" : "";
        toast.style.color = isError ? "#8c3232" : "";
        toast.style.background = isError ? "#fff3f3" : "";
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 4000);
      }
      function exportProjects() {
        exportCsv(
          "danh-sach-du-an.csv",
          [
            "Mã dự án",
            "Tên dự án",
            "Mô tả",
            "Ngày bắt đầu",
            "Ngày kết thúc",
            "Trạng thái",
            "Ngân sách",
          ],
          projects.map((project) => [
            project.id,
            project.name,
            project.description,
            project.startDate,
            project.endDate,
            project.apiStatus,
            project.budget,
          ]),
        );
      }
      function exportCsv(filename, header, rows) {
        const csv = [header, ...rows]
          .map((row) =>
            row
              .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
              .join(","),
          )
          .join("\r\n");
        const blob = new Blob(["\ufeff" + csv], {
          type: "text/csv;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
        showToast("Đã xuất CSV từ dữ liệu đang hiển thị.");
      }
      document
        .querySelectorAll(".nav button[data-page]")
        .forEach((button) =>
          button.addEventListener("click", () => showPage(button.dataset.page)),
        );
      document
        .getElementById("project-form")
        .addEventListener("submit", saveModal);
      document
        .getElementById("close-modal")
        .addEventListener("click", closeModal);
      document
        .getElementById("cancel-modal")
        .addEventListener("click", closeModal);
      document
        .getElementById("employee-lookup-search")
        .addEventListener("input", (event) =>
          renderEmployeeLookup(event.currentTarget.value),
        );
      document
        .getElementById("employee-lookup-body")
        .addEventListener("click", (event) => {
          const button = event.target.closest("[data-pick-employee]");
          if (button) pickEmployee(button.dataset.pickEmployee);
        });
      document
        .getElementById("close-employee-lookup")
        .addEventListener("click", closeEmployeePicker);
      document
        .getElementById("cancel-employee-lookup")
        .addEventListener("click", closeEmployeePicker);
      document
        .getElementById("employee-lookup-modal")
        .addEventListener("click", (event) => {
          if (event.target.id === "employee-lookup-modal")
            closeEmployeePicker();
        });
      document
        .getElementById("project-modal")
        .addEventListener("click", (event) => {
          if (event.target.id === "project-modal") closeModal();
        });
      document
        .getElementById("help-button")
        .addEventListener("click", () =>
          showToast("API dự án: " + API_BASE_URL),
        );
      document
        .getElementById("help-top")
        .addEventListener("click", () =>
          showToast("API dự án: " + API_BASE_URL),
        );
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          if (
            document
              .getElementById("employee-lookup-modal")
              .classList.contains("open")
          ) {
            closeEmployeePicker();
          } else {
            closeModal();
          }
        }
      });
      refreshData();
