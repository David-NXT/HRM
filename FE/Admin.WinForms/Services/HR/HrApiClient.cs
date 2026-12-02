using Admin.WinForms.Models.HR;
using System.Net.Http.Json;
using System.Text.Json;
using System.Net.Http.Headers;
using System.Globalization;

namespace Admin.WinForms.Services.HR;

public sealed class HrApiClient : IDisposable
{
    private readonly HttpClient _http;
    public Uri BaseAddress => _http.BaseAddress!;

    public HrApiClient() : this(new HttpClient
    {
        BaseAddress = GetBaseAddress(), Timeout = TimeSpan.FromSeconds(20)
    }) { }

    public HrApiClient(HttpClient http) => _http = http;

    private static Uri GetBaseAddress()
    {
        var address = Environment.GetEnvironmentVariable("Services__HR__BaseUrl") ?? "http://localhost:5012/";
        if (!Uri.TryCreate(address, UriKind.Absolute, out var uri) || uri.Scheme is not ("http" or "https"))
            throw new InvalidOperationException("Địa chỉ HR API không hợp lệ. Kiểm tra Services__HR__BaseUrl.");
        return new Uri(uri.AbsoluteUri.TrimEnd('/') + "/");
    }

    public Task<T> GetAsync<T>(string path, CancellationToken token) =>
        SendAsync<T>(HttpMethod.Get, path, null, token);

    public async Task DeleteEmployeeAsync(Guid employeeId, CancellationToken token)
    {
        using var request = Request(HttpMethod.Delete, $"employees/{employeeId}");
        using var response = await _http.SendAsync(request, token);
        await EnsureSuccessAsync(response, token);
        // DELETE succeeds with 204 No Content, so there is no JSON to deserialize.
        token.ThrowIfCancellationRequested();
    }

    public async Task<T> SendAsync<T>(HttpMethod method, string path, object? data, CancellationToken token)
    {
        using var request = Request(method, path);
        if (data is not null) request.Content = JsonContent.Create(data);
        using var response = await _http.SendAsync(request, token);
        await EnsureSuccessAsync(response, token);
        var result = await response.Content.ReadFromJsonAsync<T>(token)
            ?? throw new JsonException("HR API trả về dữ liệu rỗng.");
        token.ThrowIfCancellationRequested();
        return result;
    }

    public async Task<byte[]> DownloadAsync(string path, CancellationToken token)
    {
        using var request = Request(HttpMethod.Get, path);
        using var response = await _http.SendAsync(request, token);
        await EnsureSuccessAsync(response, token);
        return await response.Content.ReadAsByteArrayAsync(token);
    }

    // Identity belongs to each request, never to shared DefaultRequestHeaders.
    public async Task<T> GetOwnedAsync<T>(Guid employeeId, string path, CancellationToken token)
    {
        using var request = EmployeeRequest(HttpMethod.Get, path, employeeId);
        return await ReadAsync<T>(request, token);
    }

    public async Task<ProfileRequestRow> SaveProfileRequestAsync(Guid employeeId, Guid? requestId,
        PersonalInfo changes, bool submit, int expectedEmployeeVersion, int? expectedRequestVersion,
        IReadOnlyList<string> files, CancellationToken token)
    {
        if (expectedEmployeeVersion < 1 || (requestId.HasValue && expectedRequestVersion is not > 0))
            throw new InvalidOperationException("Hãy tải lại hồ sơ và yêu cầu trước khi lưu.");
        if (files.Count > 5) throw new InvalidOperationException("Mỗi yêu cầu chỉ nhận tối đa 5 tệp minh chứng.");
        using var content = new MultipartFormDataContent();
        content.Add(new StringContent(JsonSerializer.Serialize(changes)), "ChangesJson");
        content.Add(new StringContent(submit ? "true" : "false"), "Submit");
        content.Add(new StringContent(expectedEmployeeVersion.ToString(CultureInfo.InvariantCulture)), "ExpectedEmployeeVersion");
        if (expectedRequestVersion is { } version)
            content.Add(new StringContent(version.ToString(CultureInfo.InvariantCulture)), "ExpectedRequestVersion");
        foreach (var path in files)
        {
            token.ThrowIfCancellationRequested();
            var file = new FileInfo(path);
            var mediaType = file.Extension.ToLowerInvariant() switch
            {
                ".pdf" => "application/pdf", ".jpg" or ".jpeg" => "image/jpeg", ".png" => "image/png",
                _ => throw new InvalidOperationException("Minh chứng chỉ nhận PDF, JPG, JPEG hoặc PNG.")
            };
            if (file.Length is <= 0 or > 10 * 1024 * 1024)
                throw new InvalidOperationException("Mỗi minh chứng phải lớn hơn 0 và không quá 10 MB.");
            var fileContent = new StreamContent(file.OpenRead());
            fileContent.Headers.ContentType = new MediaTypeHeaderValue(mediaType);
            content.Add(fileContent, "Attachments", file.Name);
        }
        using var request = EmployeeRequest(requestId.HasValue ? HttpMethod.Put : HttpMethod.Post,
            requestId.HasValue ? $"me/update-requests/{requestId}" : "me/update-requests", employeeId);
        request.Content = content;
        return await ReadAsync<ProfileRequestRow>(request, token);
    }

    public async Task<ProfileRequestRow> CancelProfileRequestAsync(Guid employeeId, Guid requestId, CancellationToken token)
    {
        using var request = EmployeeRequest(HttpMethod.Post, $"me/update-requests/{requestId}/cancel", employeeId);
        return await ReadAsync<ProfileRequestRow>(request, token);
    }

    private static HttpRequestMessage EmployeeRequest(HttpMethod method, string path, Guid employeeId)
    {
        if (employeeId == Guid.Empty) throw new InvalidOperationException("Hãy nhập đúng GUID nhân viên và tải hồ sơ.");
        if (!path.StartsWith("me/", StringComparison.Ordinal))
            throw new ArgumentException("Yêu cầu cá nhân phải thuộc đường dẫn me/.", nameof(path));
        var request = new HttpRequestMessage(method, path);
        request.Headers.Add("X-Employee-Guid", employeeId.ToString());
        return request;
    }

    private async Task<T> ReadAsync<T>(HttpRequestMessage request, CancellationToken token)
    {
        using var response = await _http.SendAsync(request, token);
        await EnsureSuccessAsync(response, token);
        return await response.Content.ReadFromJsonAsync<T>(token)
            ?? throw new JsonException("HR API trả về dữ liệu rỗng.");
    }

    private static HttpRequestMessage Request(HttpMethod method, string path)
    {
        var request = new HttpRequestMessage(method, path);
        request.Headers.Add("X-Role", "HR"); // Contract of the existing local HR API.
        return request;
    }

    private static async Task EnsureSuccessAsync(HttpResponseMessage response, CancellationToken token)
    {
        if (response.IsSuccessStatusCode) return;
        var message = $"HR API trả về HTTP {(int)response.StatusCode}.";
        try
        {
            using var error = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(token), cancellationToken: token);
            if (error.RootElement.ValueKind == JsonValueKind.Object)
            {
                if (error.RootElement.TryGetProperty("message", out var detail) && detail.ValueKind == JsonValueKind.String)
                    message += " " + detail.GetString();
                else if (error.RootElement.TryGetProperty("title", out var title) && title.ValueKind == JsonValueKind.String)
                    message += " " + title.GetString();
            }
        }
        catch (JsonException) { }
        throw new HttpRequestException(message, null, response.StatusCode);
    }

    public Task<EmployeePage> EmployeesAsync(string? keyword, int page, int size, CancellationToken token) =>
        GetAsync<EmployeePage>($"employees?keyword={Uri.EscapeDataString(keyword?.Trim() ?? "")}&page={page}&pageSize={size}", token);

    public async Task<List<EmployeeRow>> AllEmployeesAsync(CancellationToken token)
    {
        var result = new List<EmployeeRow>();
        for (var page = 1; ; page++)
        {
            var batch = await EmployeesAsync(null, page, 100, token);
            result.AddRange(batch.Items);
            if (batch.Items.Count == 0 || (long)page * 100 >= batch.Total) return result;
        }
    }

    public void Dispose() => _http.Dispose();
}
