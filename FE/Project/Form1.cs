using System.Net;
using System.Globalization;
using System.Text.Json;
using Project.DTOs;
using Project.Services;

namespace Project
{
    public partial class Form1 : Form
    {
        private readonly ProjectApiService _projectApi;
        private readonly AttendanceApiService _attendanceApi;
        private List<EmployeeDirectoryDto> _employees = [];
        private List<ProjectDto> _projects = [];
        private List<ProjectMemberDto> _projectMembers = [];
        private List<TaskDto> _tasks = [];
        private bool _suspendSelectionEvents;

        public Form1() : this(Program.ProjectApi, Program.AttendanceApi)
        {
        }

        internal Form1(ProjectApiService projectApi, AttendanceApiService attendanceApi)
        {
            _projectApi = projectApi;
            _attendanceApi = attendanceApi;
            InitializeComponent();

            cmbEmployee.SelectedIndexChanged += async (_, _) =>
            {
                if (_suspendSelectionEvents)
                {
                    return;
                }

                UpdateProjectOptions();
                await LoadTimesheetsAsync();
            };
            cmbProject.SelectedIndexChanged += (_, _) => UpdateTaskOptions();
            dtpWorkDate.ValueChanged += (_, _) => ResetAttendanceStatus();
            txtHours.TextChanged += (_, _) => ResetAttendanceStatus();
            btnSubmit.Click += async (_, _) => await SubmitTimesheetAsync();
            btnRefresh.Click += async (_, _) => await LoadInitialDataAsync();
            Shown += async (_, _) => await LoadInitialDataAsync();
        }

        private async Task LoadInitialDataAsync()
        {
            SetBusy(true, keepHoursEditable: true);
            SetStatus("Đang tải danh sách nhân viên, dự án và công việc...", Color.FromArgb(70, 80, 95));

            try
            {
                _employees = await _projectApi.GetEmployeesAsync();
                _projects = await _projectApi.GetAllAsync();
                _projectMembers = await _projectApi.GetProjectMembersAsync();
                _tasks = await _projectApi.GetTasksAsync();

                _suspendSelectionEvents = true;
                cmbEmployee.DataSource = _employees;
                cmbEmployee.DisplayMember = nameof(EmployeeDirectoryDto.DisplayName);
                cmbProject.DataSource = null;
                cmbTask.DataSource = null;
                _suspendSelectionEvents = false;

                if (_employees.Count == 0)
                {
                    SetStatus("Không tìm thấy nhân viên đang hoạt động.", Color.Firebrick);
                    ClearTimesheets();
                    return;
                }

                UpdateProjectOptions();
                await LoadTimesheetsAsync();
                SetStatus("Chọn ngày, dự án, công việc và số giờ để gửi bảng chấm công.", Color.FromArgb(70, 80, 95));
            }
            catch (HttpRequestException ex)
            {
                _suspendSelectionEvents = false;
                ShowServiceError(ex);
            }
            catch (JsonException)
            {
                _suspendSelectionEvents = false;
                ShowError("Máy chủ trả về dữ liệu không hợp lệ. Vui lòng tải lại.");
            }
            catch (InvalidDataException ex)
            {
                _suspendSelectionEvents = false;
                ShowError(ex.Message);
            }
            catch (TaskCanceledException)
            {
                _suspendSelectionEvents = false;
                ShowError("Tải dữ liệu quá thời gian. Vui lòng thử lại.");
            }
            finally
            {
                _suspendSelectionEvents = false;
                SetBusy(false);
            }
        }

        private void UpdateProjectOptions()
        {
            var employee = cmbEmployee.SelectedItem as EmployeeDirectoryDto;
            var memberProjects = employee is null
                ? []
                : _projectMembers
                    .Where(member => member.EmployeeId == employee.EmployeeId
                                     && string.Equals(member.Status, "Active", StringComparison.OrdinalIgnoreCase))
                    .Select(member => member.ProjectId)
                    .ToHashSet();
            var availableProjects = _projects
                .Where(project => memberProjects.Contains(project.ProjectId))
                .ToList();

            _suspendSelectionEvents = true;
            cmbProject.DataSource = null;
            cmbProject.DisplayMember = nameof(ProjectDto.ProjectName);
            cmbProject.DataSource = availableProjects;
            _suspendSelectionEvents = false;

            UpdateTaskOptions();

            if (employee is not null && availableProjects.Count == 0)
            {
                SetStatus("Nhân viên này chưa được phân công vào dự án đang hoạt động nào.", Color.FromArgb(180, 110, 0));
            }
        }

        private void UpdateTaskOptions()
        {
            var project = cmbProject.SelectedItem as ProjectDto;
            var availableTasks = project is null
                ? []
                : _tasks.Where(task => task.ProjectId == project.ProjectId).ToList();

            _suspendSelectionEvents = true;
            cmbTask.DataSource = null;
            cmbTask.DisplayMember = nameof(TaskDto.TaskName);
            cmbTask.DataSource = availableTasks;
            _suspendSelectionEvents = false;
        }

        private async Task LoadTimesheetsAsync()
        {
            var employee = cmbEmployee.SelectedItem as EmployeeDirectoryDto;
            if (employee is null)
            {
                ClearTimesheets();
                return;
            }

            try
            {
                var timesheets = await _projectApi.GetTimesheetsAsync(employee.EmployeeId);
                lvTimesheets.BeginUpdate();
                lvTimesheets.Items.Clear();

                foreach (var timesheet in timesheets.OrderByDescending(item => item.WorkDate))
                {
                    var row = new ListViewItem(timesheet.WorkDate.ToString("dd/MM/yyyy"));
                    row.SubItems.Add(timesheet.ProjectName);
                    row.SubItems.Add(timesheet.TaskName);
                    row.SubItems.Add(timesheet.HoursWorked.ToString("0.##"));
                    row.SubItems.Add(GetStatusLabel(timesheet.Status));
                    row.SubItems.Add(timesheet.Description ?? string.Empty);
                    row.SubItems.Add(timesheet.RejectReason ?? string.Empty);
                    lvTimesheets.Items.Add(row);
                }

                lvTimesheets.EndUpdate();
                lblSummary.Text = $"Bảng chấm công: {timesheets.Count}";
            }
            catch (HttpRequestException ex)
            {
                ShowServiceError(ex);
            }
            catch (JsonException)
            {
                ShowError("Không tải được bảng chấm công. Vui lòng tải lại.");
            }
            catch (InvalidDataException ex)
            {
                ShowError(ex.Message);
            }
            catch (TaskCanceledException)
            {
                ShowError("Tải bảng chấm công quá thời gian. Vui lòng thử lại.");
            }
        }

        private async Task SubmitTimesheetAsync()
        {
            var employee = cmbEmployee.SelectedItem as EmployeeDirectoryDto;
            var project = cmbProject.SelectedItem as ProjectDto;
            var task = cmbTask.SelectedItem as TaskDto;
            if (employee is null || project is null || task is null)
            {
                ShowError("Vui lòng chọn nhân viên, dự án và công việc hợp lệ.");
                return;
            }

            var member = _projectMembers.FirstOrDefault(item =>
                item.EmployeeId == employee.EmployeeId
                && item.ProjectId == project.ProjectId
                && string.Equals(item.Status, "Active", StringComparison.OrdinalIgnoreCase));
            if (member is null)
            {
                ShowError("Nhân viên chưa được phân công vào dự án đã chọn.");
                return;
            }

            if (!TryParseHours(txtHours.Text, out var hoursWorked))
            {
                ShowError("Số giờ phải lớn hơn 0 và không quá 24. Dùng dấu chấm hoặc dấu phẩy cho phần thập phân.");
                txtHours.Focus();
                txtHours.SelectAll();
                return;
            }

            var workDate = DateOnly.FromDateTime(dtpWorkDate.Value);

            SetBusy(true);
            lblAttendanceHours.Text = "Đang kiểm tra...";
            SetStatus("Đang xác minh dữ liệu chấm công...", Color.FromArgb(70, 80, 95));
            try
            {
                var attendance = await _attendanceApi.GetWorkHoursAsync(employee.EmployeeId, workDate);
                if (attendance is null || attendance.RecordCount == 0)
                {
                    lblAttendanceHours.Text = "Không tìm thấy dữ liệu";
                    SetStatus("Không thể gửi: không tìm thấy dữ liệu chấm công trong ngày đã chọn.", Color.Firebrick);
                    return;
                }

                if (attendance.EmployeeId != employee.EmployeeId || attendance.Date != workDate)
                {
                    throw new InvalidDataException("Dữ liệu chấm công không khớp với nhân viên hoặc ngày đã chọn.");
                }

                lblAttendanceHours.Text = $"{attendance.TotalWorkHours:0.##} giờ";
                if (hoursWorked != attendance.TotalWorkHours)
                {
                    SetStatus(
                        $"Không thể gửi: bạn đã nhập {hoursWorked:0.##} giờ, nhưng dữ liệu chấm công ghi nhận {attendance.TotalWorkHours:0.##} giờ.",
                        Color.Firebrick);
                    MessageBox.Show(
                        $"Số giờ đã nhập ({hoursWorked:0.##}) không khớp với dữ liệu chấm công ({attendance.TotalWorkHours:0.##}).",
                        "Gửi bảng chấm công thất bại",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning);
                    return;
                }

                await _projectApi.CreateTimesheetAsync(new CreateTimesheetDto
                {
                    ProjectMemberId = member.ProjectMemberId,
                    TaskId = task.TaskId,
                    WorkDate = DateTime.SpecifyKind(workDate.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc),
                    HoursWorked = hoursWorked,
                    Description = string.IsNullOrWhiteSpace(txtDescription.Text)
                        ? null
                        : txtDescription.Text.Trim()
                });

                SetStatus("Đã gửi bảng chấm công. Số giờ khớp với dữ liệu chấm công.", Color.DarkGreen);
                MessageBox.Show(
                    "Đã gửi bảng chấm công thành công.",
                    "Thành công",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information);
                txtDescription.Clear();
                await LoadTimesheetsAsync();
            }
            catch (HttpRequestException ex)
            {
                ShowServiceError(ex);
            }
            catch (JsonException)
            {
                ShowError("Dữ liệu phản hồi không hợp lệ. Vui lòng tải lại.");
            }
            catch (InvalidDataException ex)
            {
                ShowError(ex.Message);
            }
            catch (TaskCanceledException)
            {
                ShowError("Gửi bảng chấm công quá thời gian. Vui lòng thử lại.");
            }
            finally
            {
                SetBusy(false);
            }
        }

        private void ResetAttendanceStatus()
        {
            lblAttendanceHours.Text = "Chưa kiểm tra";
        }

        private static bool TryParseHours(string input, out decimal hours)
        {
            var normalized = input.Trim().Replace(',', '.');
            return decimal.TryParse(
                       normalized,
                       NumberStyles.AllowDecimalPoint,
                       CultureInfo.InvariantCulture,
                       out hours)
                   && hours > 0
                   && hours <= 24;
        }

        private void ClearTimesheets()
        {
            lvTimesheets.Items.Clear();
            lblSummary.Text = "Bảng chấm công: 0";
        }

        private void SetBusy(bool busy, bool keepHoursEditable = false)
        {
            cmbEmployee.Enabled = !busy;
            cmbProject.Enabled = !busy;
            cmbTask.Enabled = !busy;
            dtpWorkDate.Enabled = !busy;
            txtHours.Enabled = !busy || keepHoursEditable;
            txtDescription.Enabled = !busy;
            btnSubmit.Enabled = !busy;
            btnRefresh.Enabled = !busy;
            UseWaitCursor = busy;
        }

        private void SetStatus(string message, Color color)
        {
            lblStatus.Text = message;
            lblStatus.ForeColor = color;
        }

        private static string GetStatusLabel(string status) => status switch
        {
            var value when string.Equals(value, "Pending", StringComparison.OrdinalIgnoreCase)
                || string.Equals(value, "SUBMITTED", StringComparison.OrdinalIgnoreCase) => "Chờ duyệt",
            var value when string.Equals(value, "Approved", StringComparison.OrdinalIgnoreCase) => "Đã duyệt",
            var value when string.Equals(value, "Rejected", StringComparison.OrdinalIgnoreCase) => "Từ chối",
            _ => status
        };

        private void ShowServiceError(HttpRequestException exception)
        {
            var message = exception.StatusCode switch
            {
                HttpStatusCode.BadRequest => $"Yêu cầu gửi bảng chấm công không hợp lệ.\n{exception.Message}",
                HttpStatusCode.Conflict => $"Bảng chấm công bị từ chối vì dữ liệu không hợp lệ hoặc không khớp với dữ liệu chấm công.\n{exception.Message}",
                HttpStatusCode.NotFound => $"Không tìm thấy dữ liệu cần thiết.\n{exception.Message}",
                HttpStatusCode.ServiceUnavailable => "Dịch vụ chấm công hoặc bảng chấm công hiện không khả dụng. Bảng chấm công chưa được gửi.",
                null => "Không thể kết nối đến máy chủ. Hãy kiểm tra kết nối và thử lại.",
                _ => $"Không thể hoàn tất yêu cầu.\n{exception.Message}"
            };
            ShowError(message);
        }

        private void ShowError(string message)
        {
            SetStatus(message, Color.Firebrick);
            MessageBox.Show(message, "Lỗi", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}
