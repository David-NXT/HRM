# Đặc tả Giao diện Phân hệ Payroll

Tài liệu mô tả chi tiết các thành phần giao diện và biến cố xử lý của 4 màn hình thuộc phân hệ **Payroll** (`FE/Admin.WinForms/GUI/Controls/Payroll`), đồng bộ với các Use Case từ `UC-PAY01` đến `UC-PAY07`.

---

## 1. Bảng lương & Tính toán (`PayrollTableControl`)

### • Danh sách các thành phần của giao diện

| STT | Tên                      | Kiểu     | Ý nghĩa                                                                                | Miền giá trị                | Giá trị mặc định            | Ghi chú                                            |
| --- | ------------------------ | -------- | -------------------------------------------------------------------------------------- | --------------------------- | --------------------------- | -------------------------------------------------- |
| 1   | Bảng lương & Tính toán   | Button   | Chuyển sang màn hình bảng lương và tính lương theo kỳ.                                 | —                           | Đang chọn mặc định          | Nút điều hướng tab trong `PayrollOverviewControl`. |
| 2   | Phụ cấp & Khấu trừ       | Button   | Chuyển sang màn hình quản lý phụ cấp và khấu trừ.                                      | —                           | —                           | Nút điều hướng tab trong `PayrollOverviewControl`. |
| 3   | Phê duyệt & Quyết toán   | Button   | Chuyển sang màn hình duyệt lương, chi trả và chốt kỳ.                                  | —                           | —                           | Nút điều hướng tab trong `PayrollOverviewControl`. |
| 4   | Phiếu lương (Payslip)    | Button   | Chuyển sang màn hình tra cứu và xuất phiếu lương cá nhân.                              | —                           | —                           | Nút điều hướng tab trong `PayrollOverviewControl`. |
| 5   | Tổng Quỹ Lương Thực Lĩnh | Label    | Thống kê tổng lương Net toàn bộ nhân sự trong kỳ đang chọn.                            | Số tiền (VNĐ)               | `0 đ`                       | Tự tính từ danh sách bảng lương đã tải.            |
| 6   | Số Nhân Sự Trong Kỳ      | Label    | Thống kê số lượng bản ghi lương thuộc kỳ đang chọn.                                    | Số nguyên ≥ 0               | `0`                         | Tự đếm từ danh sách bảng lương đã tải.             |
| 7   | Tổng Tiền Phụ Cấp        | Label    | Thống kê tổng tiền phụ cấp toàn kỳ.                                                    | Số tiền (VNĐ)               | `0 đ`                       | Tự tính từ danh sách bảng lương đã tải.            |
| 8   | Tổng Khoản Khấu Trừ/Phạt | Label    | Thống kê tổng tiền khấu trừ toàn kỳ.                                                   | Số tiền (VNĐ)               | `0 đ`                       | Tự tính từ danh sách bảng lương đã tải.            |
| 9   | Kỳ lương                 | ComboBox | Chọn kỳ lương (tháng/năm và trạng thái kỳ) để hiển thị dữ liệu.                        | Danh sách kỳ từ API         | Kỳ đầu tiên trong danh sách | —                                                  |
| 10  | + Mở Kỳ Mới              | Button   | Mở hộp thoại nhập tháng/năm để tạo kỳ lương mới.                                       | —                           | —                           | —                                                  |
| 11  | Chốt & Đồng Bộ Công      | Button   | Đồng bộ số ngày công, giờ làm và OT từ Attendance Service (yêu cầu kỳ công đã LOCKED). | —                           | —                           | Có hộp thoại xác nhận trước khi gọi API.           |
| 12  | Đồng Bộ Mức Lương        | Button   | Đồng bộ lương cơ bản/lương giờ từ HR Service và phụ cấp dự án từ Project Service.      | —                           | —                           | —                                                  |
| 13  | + Tạo Bảng Lương         | Button   | Gom danh sách nhân viên có chấm công và tạo bản ghi lương `draft` còn thiếu trong kỳ.  | —                           | —                           | —                                                  |
| 14  | Tính Lương               | Button   | Tính toán lương Gross, Net, OT cho các bảng lương `draft` trong kỳ.                    | —                           | —                           | Gọi API tính tuần tự từng nhân viên.               |
| 15  | Xuất Excel (CSV)         | Button   | Xuất danh sách bảng lương đang hiển thị ra tệp `.csv`.                                 | —                           | —                           | Xử lý cục bộ qua `SaveFileDialog`.                 |
| 16  | Danh sách bảng lương     | ListView | Hiển thị bảng lương chi tiết của từng nhân viên trong kỳ; chỉ đọc.                     | Các bản ghi từ API; chỉ đọc | Theo kỳ lương đang chọn     | Chỉ xem; nhấp vào dòng để mở popup chi tiết.       |

### • Danh sách các biến cố

| STT | Thao tác / biến cố             | Sự kiện xử lý                                                 | Kết quả tương tác                                                                                                                             |
| --- | ------------------------------ | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Mở màn hình lần đầu            | `Load` → `LoadPeriodsAsync`                                   | Gọi `GET api/payroll-periods`, nạp danh sách kỳ vào ComboBox và chọn kỳ đầu tiên.                                                             |
| 2   | Chọn kỳ lương                  | `comboBox_Periods.SelectedIndexChanged` → `LoadPayrollsAsync` | Gọi `GET api/payrolls/periods/{periodID}` (kèm directory từ HR), bind dữ liệu vào ListView và cập nhật 4 thẻ thống kê.                        |
| 3   | Nhấp `+ Mở Kỳ Mới`             | `button_NewPeriod.Click` → `OnNewPeriodAsync`                 | Mở dialog nhập năm/tháng; gửi `POST api/payroll-periods` và tải lại danh sách kỳ.                                                             |
| 4   | Nhấp `Chốt & Đồng Bộ Công`     | `button_SyncAttendance.Click` → `OnSyncAttendanceAsync`       | Hỏi xác nhận, gọi `POST api/payroll-attendance/periods/{periodID}/sync` rồi tải lại bảng lương.                                               |
| 5   | Nhấp `Đồng Bộ Mức Lương`       | `button_SyncSalary.Click` → `OnSyncSalaryAsync`               | Gọi `POST api/payroll-salary/periods/{periodID}/sync` lấy lương HR & phụ cấp dự án rồi tải lại bảng lương.                                    |
| 6   | Nhấp `+ Tạo Bảng Lương`        | `button_CreatePayrolls.Click` → `OnCreatePayrollsAsync`       | Lấy danh sách nhân viên từ Attendance (`GET api/Attendance`), gọi `POST api/payroll-management/periods/{periodID}/payrolls` rồi tải lại bảng. |
| 7   | Nhấp `Tính Lương`              | `button_CalculateAll.Click` → `OnCalculateAllAsync`           | Gọi `POST api/payroll-calculation/{payrollID}/calculate` cho từng bảng lương trong kỳ, thông báo kết quả và tải lại bảng.                     |
| 8   | Nhấp `Xuất Excel (CSV)`        | `button_ExportExcel.Click` → `ExportToCsv`                    | Mở `SaveFileDialog`, ghi dữ liệu bảng lương đang có ra tệp `.csv` (UTF-8 BOM).                                                                |
| 9   | Nhấp một dòng trong bảng lương | `listView_Payrolls.MouseClick` → `ShowEmployeeDetailsAsync`   | Gọi `GET api/payrolls/{payrollID}` và `GET employees/{id}`, mở popup `PayrollEmployeeDetailsDialog` chỉ đọc.                                  |
| 10  | Nhấp các nút tab điều hướng    | `Button.Click` → `ShowPage`                                   | Chuyển đổi sang UserControl tương ứng và hủy control cũ.                                                                                      |

---

## 2. Phụ cấp & Khấu trừ (`PayrollAdjustmentControl`)

### • Danh sách các thành phần của giao diện

| STT | Tên                        | Kiểu     | Ý nghĩa                                                                             | Miền giá trị                 | Giá trị mặc định            | Ghi chú                                      |
| --- | -------------------------- | -------- | ----------------------------------------------------------------------------------- | ---------------------------- | --------------------------- | -------------------------------------------- |
| 1   | Kỳ lương                   | ComboBox | Chọn kỳ lương cần xem hoặc điều chỉnh phụ cấp/khấu trừ.                             | Danh sách kỳ từ API          | Kỳ đầu tiên trong danh sách | —                                            |
| 2   | Tìm mã / tên / ID          | TextBox  | Nhập từ khóa để lọc nhanh nhân viên trong kỳ.                                       | Văn bản                      | Rỗng                        | —                                            |
| 3   | Tìm                        | Button   | Lọc danh sách nhân viên theo từ khóa đã nhập.                                       | —                            | —                           | —                                            |
| 4   | Nhân viên                  | ComboBox | Chọn nhân viên cụ thể để xem và thêm khoản phụ cấp/khấu trừ.                        | Danh sách nhân viên trong kỳ | Nhân viên đầu tiên          | —                                            |
| 5   | + Thêm Phụ Cấp             | Button   | Mở form thêm khoản phụ cấp/thưởng cho nhân viên đang chọn.                          | —                            | —                           | Chỉ bật khi bảng lương ở trạng thái `draft`. |
| 6   | - Thêm Khấu Trừ            | Button   | Mở form thêm khoản khấu trừ/phạt cho nhân viên đang chọn.                           | —                            | —                           | Chỉ bật khi bảng lương ở trạng thái `draft`. |
| 7   | Quản lý danh mục           | Button   | Mở cửa sổ quản lý danh mục Loại phụ cấp và Lý do khấu trừ (`PayrollCatalogDialog`). | —                            | —                           | —                                            |
| 8   | Reload                     | Button   | Tải lại chi tiết phụ cấp và khấu trừ của nhân viên đang chọn.                       | —                            | —                           | —                                            |
| 9   | Danh sách khoản điều chỉnh | ListView | Hiển thị danh sách chi tiết các khoản phụ cấp và khấu trừ hiện có của nhân viên.    | Các bản ghi từ API; chỉ đọc  | Theo nhân viên đang chọn    | Chỉ xem; không sửa trực tiếp trên lưới.      |
| 10  | Thanh tóm tắt nhân sự      | Label    | Hiển thị Mã, Tên nhân viên, Phụ cấp dự án, Phụ cấp khác, Khấu trừ và Chênh lệch.    | Thông tin hiển thị           | Theo nhân viên đang chọn    | Nằm ở cuối màn hình.                         |

### • Danh sách các biến cố

| STT | Thao tác / biến cố      | Sự kiện xử lý                                                            | Kết quả tương tác                                                                                                                |
| --- | ----------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Mở màn hình lần đầu     | `Load` → `LoadPeriodsAsync`                                              | Tải danh sách kỳ lương và nạp nhân viên của kỳ đầu tiên.                                                                         |
| 2   | Chọn kỳ lương           | `comboBox_Periods.SelectedIndexChanged` → `LoadEmployeesInPeriodAsync`   | Tải danh sách bảng lương thuộc kỳ và nạp vào `comboBox_Employees`.                                                               |
| 3   | Nhấp `Tìm`              | `button_SearchEmployee.Click` → `FilterEmployeesAsync`                   | Tìm kiếm nhân viên qua Attendance API (hoặc lọc cục bộ) và cập nhật `comboBox_Employees`.                                        |
| 4   | Chọn nhân viên          | `comboBox_Employees.SelectedIndexChanged` → `LoadAdjustmentDetailsAsync` | Cập nhật trạng thái nút thêm (`draft` mới cho phép thêm), gọi `GET api/payrolls/{payrollID}` hiển thị chi tiết và thanh tóm tắt. |
| 5   | Nhấp `+ Thêm Phụ Cấp`   | `button_AddAllowance.Click` → `OnAddAllowanceAsync`                      | Mở `PayrollAdjustmentEditorDialog`, gửi `POST api/payroll-adjustments/{payrollID}/allowances` rồi tải lại chi tiết.              |
| 6   | Nhấp `- Thêm Khấu Trừ`  | `button_AddPayCut.Click` → `OnAddPayCutAsync`                            | Mở `PayrollAdjustmentEditorDialog`, gửi `POST api/payroll-adjustments/{payrollID}/paycuts` rồi tải lại chi tiết.                 |
| 7   | Nhấp `Quản lý danh mục` | `button_ManageCatalog.Click`                                             | Mở hộp thoại `PayrollCatalogDialog` để thêm/sửa/ngừng hoạt động danh mục phụ cấp & lý do khấu trừ.                               |
| 8   | Nhấp `Reload`           | `button_Reload.Click` → `LoadAdjustmentDetailsAsync`                     | Tải lại chi tiết phụ cấp/khấu trừ mới nhất từ API.                                                                               |

---

## 3. Phê duyệt & Quyết toán (`PayrollApprovalPaymentControl`)

### • Danh sách các thành phần của giao diện

| STT | Tên                           | Kiểu     | Ý nghĩa                                                                                                                          | Miền giá trị                | Giá trị mặc định            | Ghi chú                                                                |
| --- | ----------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | --------------------------- | ---------------------------------------------------------------------- |
| 1   | Bảng Lương Chờ Phê Duyệt      | Label    | Đếm số bảng lương chưa được duyệt (`draft` / `calculated`).                                                                      | Số nguyên ≥ 0               | `0`                         | Tự đếm từ danh sách tải về.                                            |
| 2   | Đã Phê Duyệt (Chờ Chi)        | Label    | Đếm số bảng lương đang ở trạng thái `approved`.                                                                                  | Số nguyên ≥ 0               | `0`                         | Tự đếm từ danh sách tải về.                                            |
| 3   | Đã Hoàn Tất Chi Trả Lương     | Label    | Đếm số bảng lương đã thanh toán (`paid`).                                                                                        | Số nguyên ≥ 0               | `0`                         | Tự đếm từ danh sách tải về.                                            |
| 4   | Kỳ lương                      | ComboBox | Chọn kỳ lương cần phê duyệt hoặc quyết toán.                                                                                     | Danh sách kỳ từ API         | Kỳ đầu tiên trong danh sách | —                                                                      |
| 5   | Duyệt Dòng                    | Button   | Phê duyệt bảng lương của 1 nhân viên đang chọn (`calculated` → `approved`).                                                      | —                           | —                           | Tự bật/tắt theo trạng thái dòng đang chọn.                             |
| 6   | Chi Trả Dòng                  | Button   | Đánh dấu đã chi trả cho 1 nhân viên đang chọn (`approved` → `paid`).                                                             | —                           | —                           | Tự bật/tắt theo trạng thái dòng đang chọn.                             |
| 7   | Phê Duyệt Tất                 | Button   | Phê duyệt hàng loạt tất cả bảng lương đang ở trạng thái `calculated` trong kỳ.                                                   | —                           | —                           | —                                                                      |
| 8   | Quyết Toán Tất                | Button   | Đánh dấu đã chi trả hàng loạt cho tất cả bảng lương `approved` trong kỳ.                                                         | —                           | —                           | —                                                                      |
| 9   | Chốt / Khóa Kỳ                | Button   | Đồng bộ và chốt trạng thái tổng hợp của kỳ lương theo trạng thái các bảng lương con.                                             | —                           | —                           | —                                                                      |
| 10  | Reload                        | Button   | Tải lại danh sách phê duyệt và chi trả của kỳ đang chọn.                                                                         | —                           | —                           | —                                                                      |
| 11  | Danh sách phê duyệt & chi trả | ListView | Hiển thị Mã NV, Họ và Tên, Lương Gross, Tổng phụ cấp, Khấu trừ/Phạt, Thực Lĩnh (NET), Trạng thái, Ngày duyệt, Ngày chi; chỉ đọc. | Các bản ghi từ API; chỉ đọc | Theo kỳ lương đang chọn     | Đổi màu chữ theo trạng thái (`paid`: xanh lá, `approved`: xanh dương). |

### • Danh sách các biến cố

| STT | Thao tác / biến cố       | Sự kiện xử lý                                                             | Kết quả tương tác                                                                                  |
| --- | ------------------------ | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | Mở màn hình lần đầu      | `Load` → `LoadPeriodsAsync`                                               | Tải danh sách kỳ lương và chọn kỳ đầu tiên.                                                        |
| 2   | Chọn kỳ lương            | `comboBox_Periods.SelectedIndexChanged` → `LoadPayrollsAsync`             | Gọi `GET api/payrolls/periods/{periodID}`, nạp bảng và cập nhật 3 thẻ thống kê.                    |
| 3   | Chọn một dòng trong bảng | `listView_Approvals.SelectedIndexChanged` → `UpdateSelectedActionButtons` | Kiểm tra trạng thái dòng chọn để bật/tắt nút `Duyệt Dòng` và `Chi Trả Dòng`.                       |
| 4   | Nhấp `Duyệt Dòng`        | `button_ApproveSelected.Click` → `OnApproveSelectedAsync`                 | Gửi `POST api/payroll-approval/{payrollID}/approve` cho dòng chọn rồi tải lại danh sách.           |
| 5   | Nhấp `Chi Trả Dòng`      | `button_PaySelected.Click` → `OnPaySelectedAsync`                         | Gửi `POST api/payroll-payment/{payrollID}/mark-as-paid` cho dòng chọn rồi tải lại danh sách.       |
| 6   | Nhấp `Phê Duyệt Tất`     | `button_ApproveAll.Click` → `OnApproveAllAsync`                           | Gửi yêu cầu phê duyệt lần lượt cho tất cả bảng lương `calculated` trong kỳ rồi tải lại.            |
| 7   | Nhấp `Quyết Toán Tất`    | `button_PayAll.Click` → `OnPayAllAsync`                                   | Gửi yêu cầu thanh toán lần lượt cho tất cả bảng lương `approved` trong kỳ rồi tải lại.             |
| 8   | Nhấp `Chốt / Khóa Kỳ`    | `button_LockPeriod.Click` → `OnLockPeriodAsync`                           | Gọi `POST api/payroll-period-management/{periodID}/update-status` để cập nhật trạng thái kỳ lương. |
| 9   | Nhấp `Reload`            | `button_Reload.Click` → `LoadPayrollsAsync`                               | Tải lại danh sách phê duyệt mới nhất của kỳ hiện tại.                                              |

---

## 4. Phiếu lương (`PayslipViewerControl`)

### • Danh sách các thành phần của giao diện

| STT | Tên                          | Kiểu          | Ý nghĩa                                                                                         | Miền giá trị                 | Giá trị mặc định            | Ghi chú                                                       |
| --- | ---------------------------- | ------------- | ----------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------- | ------------------------------------------------------------- |
| 1   | Kỳ lương                     | ComboBox      | Chọn kỳ lương cần tra cứu phiếu lương.                                                          | Danh sách kỳ từ API          | Kỳ đầu tiên trong danh sách | —                                                             |
| 2   | Nhân viên                    | ComboBox      | Chọn nhân viên thuộc kỳ để xem phiếu lương chi tiết.                                            | Danh sách nhân viên trong kỳ | Nhân viên đầu tiên          | —                                                             |
| 3   | Xuất Phiếu                   | Button        | Xuất nội dung phiếu lương đang hiển thị ra tệp PDF.                                             | —                            | —                           | Dùng thư viện `QuestPDF`.                                     |
| 4   | In Phiếu                     | Button        | Gửi lệnh in phiếu lương (hiện hiển thị hộp thoại thông báo).                                    | —                            | —                           | Chưa kết nối máy in vật lý.                                   |
| 5   | Reload                       | Button        | Tải lại dữ liệu phiếu lương của nhân viên đang chọn.                                            | —                            | —                           | —                                                             |
| 6   | Thông tin tiêu đề phiếu      | Label / Panel | Hiển thị tên công ty, tiêu đề tháng/năm, Mã NV, Họ tên và Trạng thái phiếu.                     | Thông tin hiển thị; chỉ đọc  | Theo phiếu lương đang tải   | Chỉ có dữ liệu khi phiếu ở trạng thái `approved` hoặc `paid`. |
| 7   | 1. Lương & Ngày công         | Label / Panel | Hiển thị Lương cơ bản, Công chuẩn, Tổng phụ cấp dự án, Công thực tế, Lương Gross, Tổng phụ cấp. | Thông tin hiển thị; chỉ đọc  | Theo phiếu lương đang tải   | —                                                             |
| 8   | 2. Khoản cộng (Phụ cấp)      | ListView      | Liệt kê tên khoản phụ cấp và số tiền tương ứng.                                                 | Các bản ghi từ API; chỉ đọc  | Theo phiếu lương đang tải   | Bao gồm phụ cấp dự án (nếu > 0) và các phụ cấp khác.          |
| 9   | 3. Khoản trừ (Bảo hiểm/Phạt) | ListView      | Liệt kê lý do khấu trừ và số tiền bị trừ tương ứng.                                             | Các bản ghi từ API; chỉ đọc  | Theo phiếu lương đang tải   | —                                                             |
| 10  | THỰC LĨNH (NET SALARY)       | Label / Panel | Hiển thị số tiền thực nhận cuối cùng của nhân viên.                                             | Số tiền (VNĐ)                | `0 đ`                       | —                                                             |

### • Danh sách các biến cố

| STT | Thao tác / biến cố  | Sự kiện xử lý                                                          | Kết quả tương tác                                                                                                              |
| --- | ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Mở màn hình lần đầu | `Load` → `LoadPeriodsAsync`                                            | Tải danh sách kỳ lương và nạp nhân viên của kỳ đầu tiên.                                                                       |
| 2   | Chọn kỳ lương       | `comboBox_Periods.SelectedIndexChanged` → `LoadEmployeesInPeriodAsync` | Tải danh sách nhân viên trong kỳ và tự chọn nhân viên đầu tiên.                                                                |
| 3   | Chọn nhân viên      | `comboBox_Employees.SelectedIndexChanged` → `LoadPayslipAsync`         | Gọi `GET api/payslips/{payrollID}`; nếu đã phát hành (`approved`/`paid`) thì hiển thị đầy đủ phiếu, ngược lại xóa trắng phiếu. |
| 4   | Nhấp `Xuất Phiếu`   | `button_ExportPayslip.Click` → `ExportPayslip`                         | Kiểm tra có phiếu hợp lệ, mở `SaveFileDialog` (`.pdf`), render tài liệu bằng `QuestPDF` và lưu tệp.                            |
| 5   | Nhấp `In Phiếu`     | `button_Print.Click`                                                   | Hiển thị `MessageBox` thông báo _"Đã gửi lệnh in phiếu lương tới máy in mặc định."_                                            |
| 6   | Nhấp `Reload`       | `button_Reload.Click` → `LoadPayslipAsync`                             | Gọi lại API để làm mới phiếu lương của nhân viên đang chọn.                                                                    |

---

## 5. Đối chiếu với các Use Case Payroll

| Use Case                                              | Màn hình thực hiện     | Thao tác chính trên UI                                                                        |
| ----------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------- |
| **UC-PAY01: Chốt Bảng công Tháng**                    | Bảng lương & Tính toán | Nhấp **Chốt & Đồng Bộ Công**                                                                  |
| **UC-PAY02: Nhập Khấu trừ / Phụ cấp / Thưởng**        | Phụ cấp & Khấu trừ     | Nhấp **+ Thêm Phụ Cấp** / **- Thêm Khấu Trừ**                                                 |
| **UC-PAY03: Tính Lương Tháng**                        | Bảng lương & Tính toán | Nhấp **Đồng Bộ Mức Lương** → **Tính Lương**                                                   |
| **UC-PAY04: Xem & Điều chỉnh Bảng lương**             | Bảng lương & Tính toán | Chọn kỳ lương (xem bảng) & nhấp dòng nhân viên (xem chi tiết); điều chỉnh qua `UC-PAY02`      |
| **UC-PAY05: Chốt Bảng lương & Phát hành Phiếu lương** | Phê duyệt & Quyết toán | Nhấp **Duyệt Dòng / Phê Duyệt Tất**, **Chốt / Khóa Kỳ**, và **Chi Trả Dòng / Quyết Toán Tất** |
| **UC-PAY06: Tra cứu Phiếu lương Cá nhân**             | Phiếu lương (Payslip)  | Chọn kỳ lương / nhân viên & nhấp **Xuất Phiếu**                                               |
| **UC-PAY07: Xuất Báo cáo Lương**                      | Bảng lương & Tính toán | Chọn kỳ lương & nhấp **Xuất Excel (CSV)**                                                     |
