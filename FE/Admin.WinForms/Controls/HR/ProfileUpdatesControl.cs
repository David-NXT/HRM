using Admin.WinForms.Models.HR;

namespace Admin.WinForms.Controls.HR;

public sealed partial class ProfileUpdatesControl : HrPageControl
{
    protected override Label PageStatus => Status;
    private Guid? _loadedEmployeeId;
    private EmployeeRow? _profile;
    private ProfileRequestRow? _editingRequest;
    private List<ProfileRequestRow> _requests = [];
    private readonly List<string> _newFiles = [];
    private List<AttachmentRow> _existingFiles = [];

    public ProfileUpdatesControl()
    {
        InitializeComponent();
        _loadButton.Click += async (_, _) => await RunAsync(ReloadAsync);
        _newButton.Click += async (_, _) => await RunAsync(ReloadAsync);
        _editRequestButton.Click += async (_, _) => await RunAsync(EditRequestAsync);
        _cancelRequestButton.Click += async (_, _) => await RunAsync(CancelRequestAsync);
        _draftButton.Click += async (_, _) => await RunAsync(() => SaveAsync(false));
        _submitButton.Click += async (_, _) => await RunAsync(() => SaveAsync(true));
        _chooseFilesButton.Click += async (_, _) => await RunAsync(ChooseFilesAsync);
        _clearFilesButton.Click += (_, _) => { _newFiles.Clear(); ShowFiles(); };
        _requestsGrid.SelectionChanged += (_, _) => UpdateActions();
        _requestsGrid.CurrentCellChanged += (_, _) => UpdateActions();
        _employeeGuid.TextChanged += (_, _) => ClearIdentity();
        _employeeGuid.KeyDown += async (_, e) =>
        {
            if (e.KeyCode != Keys.Enter) return;
            e.SuppressKeyPress = true;
            await RunAsync(ReloadAsync);
        };
        ClearIdentity();
    }

    private Guid EmployeeId => Guid.TryParse(_employeeGuid.Text.Trim(), out var id) && id != Guid.Empty ? id
        : throw new InvalidOperationException("Nhập đúng GUID nhân viên rồi bấm Tải hồ sơ.");
    private ProfileRequestRow SelectedRequest => _requestsGrid.CurrentRow?.Index is int index && index >= 0 && index < _requests.Count
        ? _requests[index] : throw new InvalidOperationException("Hãy chọn yêu cầu trong danh sách.");
    private bool IdentityMatches => _profile is not null && Guid.TryParse(_employeeGuid.Text.Trim(), out var id) && id == _loadedEmployeeId;

    private void ClearIdentity()
    {
        _loadedEmployeeId = null;
        _profile = null;
        _editingRequest = null;
        _requests = [];
        _requestsGrid.DataSource = null;
        _notifications.Items.Clear();
        _newFiles.Clear(); _existingFiles.Clear(); ShowFiles();
        foreach (var text in new[] { _fullName, _email, _phone, _citizenId, _address }) text.Clear();
        _profileSummary.Text = "Dán GUID từ cửa sổ Xem chi tiết nhân viên, sau đó bấm Tải hồ sơ.";
        _editorTitle.Text = "Đề nghị cập nhật thông tin cá nhân";
        Status.Text = "Chưa tải hồ sơ nhân viên.";
        UpdateActions();
    }

    protected override async Task ReloadAsync()
    {
        if (string.IsNullOrWhiteSpace(_employeeGuid.Text)) return;
        var id = EmployeeId;
        _profile = null; _editingRequest = null; UpdateActions();
        await LoadDataAsync(id);
        FillEditor(ToPersonal(_profile!));
        _editorTitle.Text = "Đề nghị mới — thông tin hiện tại của nhân viên";
        Status.Text = "Nhập nội dung muốn thay đổi, thêm minh chứng nếu có, rồi Lưu nháp hoặc Gửi yêu cầu.";
    }

    private async Task LoadDataAsync(Guid id)
    {
        var profile = Api.GetOwnedAsync<EmployeeRow>(id, "me/profile", Token);
        var requests = Api.GetOwnedAsync<List<ProfileRequestRow>>(id, "me/update-requests", Token);
        var notifications = Api.GetOwnedAsync<List<EmployeeNotificationRow>>(id, "me/notifications", Token);
        await Task.WhenAll(profile, requests, notifications);
        Token.ThrowIfCancellationRequested();
        Ensure(EmployeeId == id, "Định danh đã thay đổi. Hãy tải lại hồ sơ.");
        _profile = await profile;
        _loadedEmployeeId = id;
        _requests = await requests;
        _requestsGrid.DataSource = _requests.Select(row => new
        {
            Status = StateLabel(row.Status), SubmittedAt = row.SubmittedAt?.ToLocalTime(),
            row.ReviewReason, row.ProfileUpdateRequestId
        }).ToList();
        _notifications.Items.Clear();
        foreach (var row in await notifications)
            _notifications.Items.Add($"{row.CreatedAt.ToLocalTime():dd/MM/yyyy HH:mm} · {row.Title}: {row.Message}");
        _profileSummary.Text = $"{_profile.EmployeeCode} — {_profile.FullName} · {StateLabel(_profile.Status)} · Phiên bản hồ sơ: {_profile.Version}";
        _newFiles.Clear(); _existingFiles.Clear(); ShowFiles();
        FillEditor(ToPersonal(_profile));
        _editorTitle.Text = "Đề nghị mới — thông tin hiện tại của nhân viên";
        UpdateActions();
    }

    private async Task EditRequestAsync()
    {
        Ensure(IdentityMatches, "Hãy tải hồ sơ trước khi sửa yêu cầu.");
        var requestId = SelectedRequest.ProfileUpdateRequestId;
        var id = EmployeeId;
        _profile = null; _editingRequest = null; UpdateActions();
        await LoadDataAsync(id);
        var request = _requests.SingleOrDefault(row => row.ProfileUpdateRequestId == requestId)
            ?? throw new InvalidOperationException("Không còn yêu cầu này. Hãy tải lại danh sách.");
        Ensure(request.Status is "DRAFT" or "NEED_MORE_INFO", "Chỉ sửa bản nháp hoặc yêu cầu cần bổ sung.");
        _editingRequest = request;
        _existingFiles = request.Attachments.ToList(); ShowFiles();
        var stale = request.BaseEmployeeVersion != _profile!.Version;
        FillEditor(stale ? ToPersonal(_profile) : request.Changes);
        _editorTitle.Text = $"Đang sửa / bổ sung — {StateLabel(request.Status)}";
        Status.Text = stale
            ? "Hồ sơ gốc đã thay đổi. Đã hiển thị hồ sơ mới nhất; hãy nhập lại thay đổi mong muốn rồi lưu/gửi lại yêu cầu này."
            : "Đã mở đúng phiên bản yêu cầu. Minh chứng đã lưu được giữ lại; có thể bổ sung tệp mới.";
        UpdateActions();
    }

    private void FillEditor(PersonalInfo info)
    {
        _fullName.Text = info.FullName;
        _birth.Value = info.DateOfBirth.ToDateTime(TimeOnly.MinValue);
        _gender.SelectedItem = _gender.Items.Cast<Choice>().FirstOrDefault(c => Equals(c.Value, info.Gender));
        _email.Text = info.Email; _phone.Text = info.Phone; _citizenId.Text = info.CitizenId;
        _address.Text = info.Address ?? "";
    }
    private static PersonalInfo ToPersonal(EmployeeRow row) => new(row.FullName, row.DateOfBirth,
        row.Gender, row.Email, row.Phone, row.CitizenId, row.Address);

    private async Task SaveAsync(bool submit)
    {
        Ensure(IdentityMatches, "Hãy tải hồ sơ trước khi nhập và gửi thay đổi.");
        Ensure(new[] { _fullName, _email, _phone, _citizenId }.All(box => !string.IsNullOrWhiteSpace(box.Text)),
            "Hãy nhập đủ họ tên, email, điện thoại và CCCD/CMND.");
        Ensure(_gender.SelectedItem is Choice, "Hãy chọn giới tính.");
        Ensure(_existingFiles.Count + _newFiles.Count <= 5, "Tổng số minh chứng đã lưu và tệp mới không vượt quá 5.");
        var changes = new PersonalInfo(_fullName.Text.Trim(), DateOnly.FromDateTime(_birth.Value),
            (string)((Choice)_gender.SelectedItem!).Value!, _email.Text.Trim(), _phone.Text.Trim(),
            _citizenId.Text.Trim(), string.IsNullOrWhiteSpace(_address.Text) ? null : _address.Text.Trim());
        await Api.SaveProfileRequestAsync(EmployeeId, _editingRequest?.ProfileUpdateRequestId, changes, submit,
            _profile!.Version, _editingRequest?.Version, _newFiles, Token);
        await ReloadAsync();
        Status.Text = submit ? "Đã gửi yêu cầu chờ HR xét duyệt. Hồ sơ gốc chưa thay đổi." : "Đã lưu bản nháp. Chọn yêu cầu rồi bấm Sửa / Bổ sung để tiếp tục.";
    }

    private async Task CancelRequestAsync()
    {
        Ensure(IdentityMatches, "Hãy tải hồ sơ trước khi hủy yêu cầu.");
        var row = SelectedRequest;
        Ensure(row.Status is "DRAFT" or "PENDING", "Chỉ hủy bản nháp hoặc yêu cầu đang chờ duyệt.");
        if (!Confirm("Hủy yêu cầu cập nhật đang chọn? Hồ sơ cá nhân được giữ nguyên.")) return;
        await Api.CancelProfileRequestAsync(EmployeeId, row.ProfileUpdateRequestId, Token);
        await ReloadAsync();
        Status.Text = "Đã hủy yêu cầu cập nhật.";
    }

    private Task ChooseFilesAsync()
    {
        using var picker = new OpenFileDialog
        {
            Title = "Chọn minh chứng — tối đa 5 tệp, mỗi tệp không quá 10 MB", Multiselect = true,
            Filter = "Minh chứng PDF / JPG / PNG|*.pdf;*.jpg;*.jpeg;*.png"
        };
        if (picker.ShowDialog(this) != DialogResult.OK) return Task.CompletedTask;
        var candidate = _newFiles.Concat(picker.FileNames).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        Ensure(_existingFiles.Count + candidate.Count <= 5, "Mỗi yêu cầu chỉ có tối đa 5 tệp minh chứng, gồm cả tệp đã lưu.");
        foreach (var path in candidate)
        {
            var file = new FileInfo(path);
            Ensure(new[] { ".pdf", ".jpg", ".jpeg", ".png" }.Contains(file.Extension.ToLowerInvariant()), "Chỉ chọn PDF, JPG, JPEG hoặc PNG.");
            Ensure(file.Length is > 0 and <= 10 * 1024 * 1024, "Mỗi minh chứng phải lớn hơn 0 và không quá 10 MB.");
        }
        _newFiles.Clear(); _newFiles.AddRange(candidate); ShowFiles();
        return Task.CompletedTask;
    }

    private void ShowFiles()
    {
        _attachments.Items.Clear();
        foreach (var file in _existingFiles) _attachments.Items.Add("[Đã lưu] " + file.OriginalFileName);
        foreach (var file in _newFiles) _attachments.Items.Add("[Tệp mới] " + Path.GetFileName(file));
    }
    private void UpdateActions()
    {
        var loaded = IdentityMatches;
        _editorGroup.Enabled = _newButton.Enabled = loaded;
        var row = _requestsGrid.CurrentRow?.Index is int i && i >= 0 && i < _requests.Count ? _requests[i] : null;
        _editRequestButton.Enabled = loaded && row?.Status is "DRAFT" or "NEED_MORE_INFO";
        _cancelRequestButton.Enabled = loaded && row?.Status is "DRAFT" or "PENDING";
    }
    private static string StateLabel(string state) => state switch
    {
        "ACTIVE" => "Đang hoạt động", "DRAFT" => "Bản nháp", "PENDING" => "Chờ duyệt",
        "NEED_MORE_INFO" => "Cần bổ sung", "APPROVED" => "Đã chấp thuận", "REJECTED" => "Đã từ chối",
        "CANCELLED" => "Đã hủy", _ => state
    };
}
