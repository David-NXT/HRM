using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Admin.WinForms.Models.HR;
using Admin.WinForms.Services.HR;
using Xunit;

namespace HR.Tests;

public sealed class HrSelfServiceClientTests
{
    private static readonly Guid EmployeeId = Guid.NewGuid();
    private static readonly Guid RequestId = Guid.NewGuid();
    private static readonly PersonalInfo Changes = new("Nguyễn Minh An", new(1995, 5, 20), "Male",
        "an@example.com", "0901234567", "079195001234", "Địa chỉ mới");
    private static ProfileRequestRow Result => new(RequestId, EmployeeId, Changes, "DRAFT", null, null, null,
        DateTime.UtcNow, DateTime.UtcNow, [], 2, 3);

    [Fact]
    public async Task PersonalIdentityIsPerRequest_AndDoesNotBecomeHrAuthorization()
    {
        var count = 0;
        using var api = Client(async request =>
        {
            if (count++ == 0)
            {
                Assert.Equal("/me/update-requests", request.RequestUri!.AbsolutePath);
                Assert.Equal(EmployeeId.ToString(), request.Headers.GetValues("X-Employee-Guid").Single());
                Assert.False(request.Headers.Contains("X-Role"));
            }
            else
            {
                Assert.Equal("HR", request.Headers.GetValues("X-Role").Single());
                Assert.False(request.Headers.Contains("X-Employee-Guid"));
            }
            await Task.CompletedTask;
            return Json(new List<ProfileRequestRow>());
        });
        await api.GetOwnedAsync<List<ProfileRequestRow>>(EmployeeId, "me/update-requests", default);
        await api.GetAsync<List<ProfileRequestRow>>("update-requests", default);
        Assert.Equal(2, count);
    }

    [Fact]
    public async Task NewRequestSendsMultipartBoundary_UnicodeChanges_AndEmployeeVersion()
    {
        var folder = Path.Combine(Path.GetTempPath(), "hr-upload-test-" + Guid.NewGuid());
        Directory.CreateDirectory(folder);
        var path = Path.Combine(folder, "minh-chung.pdf");
        await File.WriteAllBytesAsync(path, "%PDF-1.4 minh chung"u8.ToArray());
        try
        {
            using var api = Client(async request =>
            {
                Assert.Equal(HttpMethod.Post, request.Method);
                Assert.Equal("/me/update-requests", request.RequestUri!.AbsolutePath);
                Assert.Equal("multipart/form-data", request.Content!.Headers.ContentType!.MediaType);
                Assert.Contains(request.Content.Headers.ContentType.Parameters, p => p.Name == "boundary");
                var parts = Assert.IsType<MultipartFormDataContent>(request.Content).ToList();
                HttpContent Part(string name) => parts.Single(p => p.Headers.ContentDisposition!.Name!.Trim('"') == name);
                Assert.Equal("true", await Part("Submit").ReadAsStringAsync());
                Assert.Equal("3", await Part("ExpectedEmployeeVersion").ReadAsStringAsync());
                Assert.DoesNotContain(parts, p => p.Headers.ContentDisposition!.Name!.Trim('"') == "ExpectedRequestVersion");
                using var json = JsonDocument.Parse(await Part("ChangesJson").ReadAsStringAsync());
                Assert.Equal(Changes.FullName, json.RootElement.GetProperty("FullName").GetString());
                Assert.Equal("application/pdf", Part("Attachments").Headers.ContentType!.MediaType);
                Assert.Equal(await File.ReadAllBytesAsync(path), await Part("Attachments").ReadAsByteArrayAsync());
                return Json(Result);
            });
            var saved = await api.SaveProfileRequestAsync(EmployeeId, null, Changes, true, 3, null, [path], default);
            Assert.Equal(RequestId, saved.ProfileUpdateRequestId);
        }
        finally { File.Delete(path); Directory.Delete(folder); }
    }

    [Fact]
    public async Task EditingDraftSendsBothVersions_AndRejectsMissingRequestVersionBeforeHttp()
    {
        var count = 0;
        using var api = Client(async request =>
        {
            count++;
            Assert.Equal(HttpMethod.Put, request.Method);
            Assert.EndsWith(RequestId.ToString(), request.RequestUri!.AbsolutePath);
            var parts = Assert.IsType<MultipartFormDataContent>(request.Content).ToList();
            Assert.Equal("2", await parts.Single(p => p.Headers.ContentDisposition!.Name!.Trim('"') == "ExpectedRequestVersion").ReadAsStringAsync());
            Assert.Equal("3", await parts.Single(p => p.Headers.ContentDisposition!.Name!.Trim('"') == "ExpectedEmployeeVersion").ReadAsStringAsync());
            return Json(Result);
        });
        await Assert.ThrowsAsync<InvalidOperationException>(() => api.SaveProfileRequestAsync(EmployeeId,
            RequestId, Changes, false, 3, null, [], default));
        Assert.Equal(0, count);
        await api.SaveProfileRequestAsync(EmployeeId, RequestId, Changes, false, 3, 2, [], default);
        Assert.Equal(1, count);
    }

    [Fact]
    public async Task InvalidAttachmentClosesPreviouslyOpenedStreams_WithoutSendingHttp()
    {
        var folder = Path.Combine(Path.GetTempPath(), "hr-upload-test-" + Guid.NewGuid());
        Directory.CreateDirectory(folder);
        var good = Path.Combine(folder, "minh-chung.pdf");
        var bad = Path.Combine(folder, "script.exe");
        await File.WriteAllTextAsync(good, "%PDF-1.4 sample");
        await File.WriteAllTextAsync(bad, "invalid");
        try
        {
            using var api = Client(_ => throw new Xunit.Sdk.XunitException("Invalid upload must not be sent."));
            await Assert.ThrowsAsync<InvalidOperationException>(() => api.SaveProfileRequestAsync(EmployeeId,
                null, Changes, false, 3, null, [good, bad], default));
            using var exclusive = new FileStream(good, FileMode.Open, FileAccess.ReadWrite, FileShare.None);
            Assert.True(exclusive.CanRead);
        }
        finally { File.Delete(good); File.Delete(bad); Directory.Delete(folder); }
    }

    [Fact]
    public async Task EmptyEmployeeIdentityCannotSendOwnedRequest()
    {
        using var api = Client(_ => throw new Xunit.Sdk.XunitException("No HTTP expected."));
        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            api.GetOwnedAsync<List<ProfileRequestRow>>(Guid.Empty, "me/update-requests", default));
    }

    private static HrApiClient Client(Func<HttpRequestMessage, Task<HttpResponseMessage>> handler) =>
        new(new HttpClient(new Handler(handler)) { BaseAddress = new Uri("http://hr-tests.invalid/") });
    private static HttpResponseMessage Json<T>(T value) => new(HttpStatusCode.OK) { Content = JsonContent.Create(value) };
    private sealed class Handler(Func<HttpRequestMessage, Task<HttpResponseMessage>> run) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token) => run(request);
    }
}
