const API_BASE_URL = {
  payroll: "http://localhost:5267",
  attendance: "http://localhost:5231"
};

let connectionStatusHandler = () => {};

// Đăng ký callback để giao diện nhận thay đổi trạng thái kết nối.
export function configureApi(onConnectionChange) {
  connectionStatusHandler = onConnectionChange;
}

// Gửi HTTP request, chuẩn hóa response và báo lỗi API.
async function request(baseUrl, path, options = {}) {
  let response;

  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers
      }
    });
  } catch (error) {
    connectionStatusHandler(false);
    throw new Error(
      `Không gọi được ${baseUrl}. Hãy kiểm tra API đang chạy và CORS. (${error.message})`
    );
  }

  if (response.status === 404 && options.allowNotFound) {
    return null;
  }

  const body = await response.text();

  if (!response.ok) {
    let detail = body;

    try {
      const parsed = JSON.parse(body);
      detail = parsed.message || parsed.title || body;
    } catch {
      // The API may return a plain-text error.
    }

    throw new Error(detail || `API trả về HTTP ${response.status}.`);
  }

  connectionStatusHandler(true);

  if (!body) {
    return null;
  }

  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

// Gọi endpoint thuộc Payroll API.
export function payrollApi(path, options) {
  return request(API_BASE_URL.payroll, path, options);
}

// Gọi endpoint thuộc Attendance API.
export function attendanceApi(path, options) {
  return request(API_BASE_URL.attendance, path, options);
}

// Tạo cấu hình POST với payload JSON.
export function postJson(body) {
  return {
    method: "POST",
    body: JSON.stringify(body)
  };
}
