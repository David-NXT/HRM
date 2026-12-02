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
            SetStatus("Loading employees, projects, and tasks...", Color.FromArgb(70, 80, 95));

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
                    SetStatus("No active employees were found.", Color.Firebrick);
                    ClearTimesheets();
                    return;
                }

                UpdateProjectOptions();
                await LoadTimesheetsAsync();
                SetStatus("Select a date, project, task, and hours to submit a timesheet.", Color.FromArgb(70, 80, 95));
            }
            catch (HttpRequestException ex)
            {
                _suspendSelectionEvents = false;
                ShowServiceError(ex);
            }
            catch (JsonException)
            {
                _suspendSelectionEvents = false;
                ShowError("The server returned invalid data. Please refresh.");
            }
            catch (InvalidDataException ex)
            {
                _suspendSelectionEvents = false;
                ShowError(ex.Message);
            }
            catch (TaskCanceledException)
            {
                _suspendSelectionEvents = false;
                ShowError("Loading data timed out. Please try again.");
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
                SetStatus("This employee is not assigned to an active project.", Color.FromArgb(180, 110, 0));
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
                lblSummary.Text = $"Timesheets: {timesheets.Count}";
            }
            catch (HttpRequestException ex)
            {
                ShowServiceError(ex);
            }
            catch (JsonException)
            {
                ShowError("Could not load timesheets. Please refresh.");
            }
            catch (InvalidDataException ex)
            {
                ShowError(ex.Message);
            }
            catch (TaskCanceledException)
            {
                ShowError("Loading timesheets timed out. Please try again.");
            }
        }

        private async Task SubmitTimesheetAsync()
        {
            var employee = cmbEmployee.SelectedItem as EmployeeDirectoryDto;
            var project = cmbProject.SelectedItem as ProjectDto;
            var task = cmbTask.SelectedItem as TaskDto;
            if (employee is null || project is null || task is null)
            {
                ShowError("Select a valid employee, project, and task.");
                return;
            }

            var member = _projectMembers.FirstOrDefault(item =>
                item.EmployeeId == employee.EmployeeId
                && item.ProjectId == project.ProjectId
                && string.Equals(item.Status, "Active", StringComparison.OrdinalIgnoreCase));
            if (member is null)
            {
                ShowError("The employee is not assigned to the selected project.");
                return;
            }

            if (!TryParseHours(txtHours.Text, out var hoursWorked))
            {
                ShowError("Hours must be greater than 0 and no more than 24. Use a period or comma for decimals.");
                txtHours.Focus();
                txtHours.SelectAll();
                return;
            }

            var workDate = DateOnly.FromDateTime(dtpWorkDate.Value);

            SetBusy(true);
            lblAttendanceHours.Text = "Checking...";
            SetStatus("Verifying attendance records...", Color.FromArgb(70, 80, 95));
            try
            {
                var attendance = await _attendanceApi.GetWorkHoursAsync(employee.EmployeeId, workDate);
                if (attendance is null || attendance.RecordCount == 0)
                {
                    lblAttendanceHours.Text = "No records found";
                    SetStatus("Submission rejected: no attendance records were found for this date.", Color.Firebrick);
                    return;
                }

                if (attendance.EmployeeId != employee.EmployeeId || attendance.Date != workDate)
                {
                    throw new InvalidDataException("The attendance record does not match the selected employee or date.");
                }

                lblAttendanceHours.Text = $"{attendance.TotalWorkHours:0.##} hours";
                if (hoursWorked != attendance.TotalWorkHours)
                {
                    SetStatus(
                        $"Submission rejected: {hoursWorked:0.##} hours were entered, but attendance records {attendance.TotalWorkHours:0.##} hours.",
                        Color.Firebrick);
                    MessageBox.Show(
                        $"Entered hours ({hoursWorked:0.##}) do not match attendance ({attendance.TotalWorkHours:0.##}).",
                        "Timesheet Submission Failed",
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

                SetStatus("Timesheet submitted successfully. The hours match attendance records.", Color.DarkGreen);
                MessageBox.Show(
                    "Timesheet submitted successfully.",
                    "Success",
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
                ShowError("The response data is invalid. Please refresh.");
            }
            catch (InvalidDataException ex)
            {
                ShowError(ex.Message);
            }
            catch (TaskCanceledException)
            {
                ShowError("Submitting the timesheet timed out. Please try again.");
            }
            finally
            {
                SetBusy(false);
            }
        }

        private void ResetAttendanceStatus()
        {
            lblAttendanceHours.Text = "Not checked";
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
            lblSummary.Text = "Timesheets: 0";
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
                || string.Equals(value, "SUBMITTED", StringComparison.OrdinalIgnoreCase) => "Pending",
            var value when string.Equals(value, "Approved", StringComparison.OrdinalIgnoreCase) => "Approved",
            var value when string.Equals(value, "Rejected", StringComparison.OrdinalIgnoreCase) => "Rejected",
            _ => status
        };

        private void ShowServiceError(HttpRequestException exception)
        {
            var message = exception.StatusCode switch
            {
                HttpStatusCode.BadRequest => $"Invalid timesheet submission.\n{exception.Message}",
                HttpStatusCode.Conflict => $"The timesheet was rejected because it is invalid or does not match attendance.\n{exception.Message}",
                HttpStatusCode.NotFound => $"Required data was not found.\n{exception.Message}",
                HttpStatusCode.ServiceUnavailable => "The attendance or timesheet service is unavailable. The timesheet was not submitted.",
                null => "Could not connect to the server. Check your connection and try again.",
                _ => $"The request could not be completed.\n{exception.Message}"
            };
            ShowError(message);
        }

        private void ShowError(string message)
        {
            SetStatus(message, Color.Firebrick);
            MessageBox.Show(message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}
