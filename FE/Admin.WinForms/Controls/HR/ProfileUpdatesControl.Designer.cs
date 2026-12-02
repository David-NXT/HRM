#nullable disable
using Admin.WinForms.Models.HR;

namespace Admin.WinForms.Controls.HR;

public sealed partial class ProfileUpdatesControl
{
    private TableLayoutPanel _layout;
    private FlowLayoutPanel _toolbar;
    private TextBox _employeeGuid;
    private Button _loadButton, _newButton, _editRequestButton, _cancelRequestButton;
    private Label _profileSummary, _editorTitle, Status;
    private GroupBox _editorGroup;
    private TextBox _fullName, _email, _phone, _citizenId, _address;
    private DateTimePicker _birth;
    private ComboBox _gender;
    private ListBox _attachments, _notifications;
    private Button _chooseFilesButton, _clearFilesButton, _draftButton, _submitButton;
    private DataGridView _requestsGrid;
    private TabControl _resultsTabs;

    private void InitializeComponent()
    {
        SuspendLayout();
        Font = new Font("Segoe UI", 9F);
        BackColor = Color.FromArgb(244, 246, 249);
        _layout = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 5, Padding = new Padding(16) };
        _layout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
        for (var i = 0; i < 4; i++) _layout.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        _layout.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        _toolbar = new FlowLayoutPanel { Dock = DockStyle.Fill, AutoSize = true, WrapContents = true };
        _employeeGuid = new TextBox { Name = "_employeeGuid", Width = 310, PlaceholderText = "Mã định danh nhân viên (GUID)", MaxLength = 36 };
        _loadButton = ActionButton("Tải hồ sơ", "_loadButton");
        _newButton = ActionButton("Đề nghị mới / Làm mới", "_newButton");
        _editRequestButton = ActionButton("Sửa / Bổ sung", "_editRequestButton");
        _cancelRequestButton = ActionButton("Hủy yêu cầu", "_cancelRequestButton");
        _toolbar.Controls.Add(new Label { Text = "GUID nhân viên:", AutoSize = true, Margin = new Padding(3, 8, 3, 3) });
        _toolbar.Controls.AddRange([_employeeGuid, _loadButton, _newButton, _editRequestButton, _cancelRequestButton]);
        _profileSummary = new Label { Name = "_profileSummary", Dock = DockStyle.Fill, AutoSize = true, Padding = new Padding(2, 6, 2, 8), ForeColor = Color.FromArgb(35, 83, 166) };

        _editorGroup = new GroupBox { Name = "_editorGroup", Text = "Đề nghị cập nhật thông tin cá nhân", Dock = DockStyle.Fill, AutoSize = true, Padding = new Padding(12) };
        var editor = new TableLayoutPanel { Dock = DockStyle.Top, AutoSize = true, ColumnCount = 1, RowCount = 5 };
        editor.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
        for (var i = 0; i < 5; i++) editor.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        _editorTitle = new Label { Name = "_editorTitle", AutoSize = true, Padding = new Padding(0, 0, 0, 5) };
        var fields = new TableLayoutPanel { Dock = DockStyle.Fill, AutoSize = true, ColumnCount = 4, RowCount = 4 };
        fields.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 115));
        fields.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        fields.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 115));
        fields.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        for (var i = 0; i < 3; i++) fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 34));
        fields.RowStyles.Add(new RowStyle(SizeType.Absolute, 48));
        _fullName = Input("_fullName", 150); _email = Input("_email", 200);
        _phone = Input("_phone", 20); _citizenId = Input("_citizenId", 12); _address = Input("_address", 500);
        _address.Multiline = true;
        _birth = new DateTimePicker { Name = "_birth", Dock = DockStyle.Fill, Format = DateTimePickerFormat.Custom, CustomFormat = "dd/MM/yyyy", MinDate = new DateTime(1900, 1, 1) };
        _gender = new ComboBox { Name = "_gender", Dock = DockStyle.Fill, DropDownStyle = ComboBoxStyle.DropDownList };
        _gender.Items.AddRange([new Choice("Male", "Nam"), new Choice("Female", "Nữ"), new Choice("Other", "Khác")]);
        void AddField(string title, Control control, int col, int row)
        {
            fields.Controls.Add(new Label { Text = title, AutoSize = true, Anchor = AnchorStyles.Left }, col, row);
            control.Margin = new Padding(3, 4, 8, 4); fields.Controls.Add(control, col + 1, row);
        }
        AddField("Họ tên *", _fullName, 0, 0); AddField("Ngày sinh *", _birth, 2, 0);
        AddField("Giới tính", _gender, 0, 1); AddField("Email *", _email, 2, 1);
        AddField("Điện thoại *", _phone, 0, 2); AddField("CCCD/CMND *", _citizenId, 2, 2);
        AddField("Địa chỉ", _address, 0, 3); fields.SetColumnSpan(_address, 3);
        var evidence = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 2, RowCount = 1, Height = 52, Margin = new Padding(0, 5, 0, 5) };
        evidence.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100)); evidence.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
        _attachments = new ListBox { Name = "_attachments", Dock = DockStyle.Fill, IntegralHeight = false };
        _chooseFilesButton = ActionButton("Chọn minh chứng", "_chooseFilesButton");
        _clearFilesButton = ActionButton("Xóa tệp mới", "_clearFilesButton");
        var fileButtons = new FlowLayoutPanel { AutoSize = true, Dock = DockStyle.Fill, WrapContents = false };
        fileButtons.Controls.AddRange([_chooseFilesButton, _clearFilesButton]);
        evidence.Controls.Add(_attachments, 0, 0); evidence.Controls.Add(fileButtons, 1, 0);
        var help = new Label { AutoSize = true, Text = "Minh chứng không bắt buộc: PDF, JPG, PNG; tối đa 5 tệp, mỗi tệp 10 MB. Tệp đã lưu được giữ lại.", ForeColor = Color.FromArgb(80, 96, 115) };
        var actions = new FlowLayoutPanel { Dock = DockStyle.Fill, AutoSize = true, WrapContents = false };
        _draftButton = ActionButton("Lưu nháp", "_draftButton"); _submitButton = ActionButton("Gửi yêu cầu", "_submitButton");
        _submitButton.BackColor = Color.FromArgb(35, 83, 166); _submitButton.ForeColor = Color.White;
        actions.Controls.AddRange([_draftButton, _submitButton]);
        editor.Controls.Add(_editorTitle, 0, 0); editor.Controls.Add(fields, 0, 1); editor.Controls.Add(evidence, 0, 2);
        editor.Controls.Add(help, 0, 3); editor.Controls.Add(actions, 0, 4); _editorGroup.Controls.Add(editor);
        Status = new Label { Name = "Status", AutoSize = true, Dock = DockStyle.Fill, Padding = new Padding(2, 7, 2, 7), ForeColor = Color.FromArgb(80, 96, 115) };
        _requestsGrid = new DataGridView
        {
            Name = "_requestsGrid", Dock = DockStyle.Fill, ReadOnly = true, AutoGenerateColumns = false,
            AllowUserToAddRows = false, AllowUserToDeleteRows = false, MultiSelect = false,
            SelectionMode = DataGridViewSelectionMode.FullRowSelect, AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill,
            BackgroundColor = Color.White, RowHeadersVisible = false
        };
        foreach (var (property, title) in new[] { ("Status", "Trạng thái"), ("SubmittedAt", "Thời điểm gửi"), ("ReviewReason", "Ý kiến xử lý"), ("ProfileUpdateRequestId", "Mã yêu cầu") })
            _requestsGrid.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = property, HeaderText = title, Name = property });
        _requestsGrid.Columns["SubmittedAt"].DefaultCellStyle.Format = "dd/MM/yyyy HH:mm";
        _notifications = new ListBox { Name = "_notifications", Dock = DockStyle.Fill, HorizontalScrollbar = true };
        _resultsTabs = new TabControl { Name = "_resultsTabs", Dock = DockStyle.Fill, MinimumSize = new Size(0, 110) };
        var requestPage = new TabPage("Yêu cầu của tôi"); requestPage.Controls.Add(_requestsGrid);
        var notificationPage = new TabPage("Thông báo kết quả"); notificationPage.Controls.Add(_notifications);
        _resultsTabs.TabPages.AddRange([requestPage, notificationPage]);
        _layout.Controls.Add(_toolbar, 0, 0); _layout.Controls.Add(_profileSummary, 0, 1); _layout.Controls.Add(_editorGroup, 0, 2);
        _layout.Controls.Add(Status, 0, 3); _layout.Controls.Add(_resultsTabs, 0, 4);
        Controls.Add(_layout); Name = "ProfileUpdatesControl"; Size = new Size(1100, 700);
        ResumeLayout(false);
    }

    private static Button ActionButton(string text, string name) => new()
    { Name = name, Text = text, AutoSize = true, MinimumSize = new Size(95, 30), Margin = new Padding(3) };
    private static TextBox Input(string name, int maximum) => new() { Name = name, Dock = DockStyle.Fill, MaxLength = maximum };
}
