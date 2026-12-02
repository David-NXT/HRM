# Giao diện phân hệ HR trong WinForms

**Ảnh chụp giao diện, danh sách thành phần và danh sách biến cố**

Bản trình bày theo mẫu báo cáo — ngày 02/12/2026

Tài liệu gồm 47 ảnh chụp các màn hình, form và hộp thoại HR trong ứng dụng Admin.WinForms. Mỗi ảnh được đặt ngay trước bảng mô tả thành phần và bảng biến cố của chính giao diện đó.

Ảnh được chụp từ các control và form thật của chương trình với dữ liệu minh họa cung cấp trong bộ nhớ. Các thao tác ghi nghiệp vụ được chặn trong quá trình chụp; không sử dụng hay thay đổi dữ liệu trong database. Cửa sổ form được điều chỉnh kích thước để thấy rõ trường nhập. Đây là minh họa giao diện, không phải xác nhận kiểm thử nghiệp vụ đầu cuối trên database thật.

Quy ước: STT là số thứ tự thành phần trong bảng. Giá trị mặc định mô tả trạng thái khởi tạo hoặc dữ liệu được nạp vào form trước khi người dùng sửa; dữ liệu minh họa nhìn thấy trong ảnh có thể đã được nhập để minh họa thao tác. Nút không có miền dữ liệu nhập được ghi dấu —. Trường có dấu * cần được điền/chọn theo quy tắc nghiệp vụ.

| Nhóm | Số ảnh | Phạm vi |
| --- | --- | --- |
| Màn hình / tab chính | 9 | HR-01 đến HR-09 |
| Form nghiệp vụ và biến thể Full-time / Part-time | 24 | HR-10 đến HR-33 |
| Hộp thoại xác nhận / lưu tệp | 7 | HR-34 đến HR-40 |
| Tình huống minh họa bổ sung | 7 | HR-41 đến HR-47 |

Các mục HR được mở từ ba menu: Employee, Contracts and Work và Organization. Các menu Attendance, Payroll, Project và Dashboard có thể xuất hiện trong khung điều hướng chung nhưng không thuộc phạm vi mô tả của tài liệu.

## Danh mục hình

| Mã hình | Tên giao diện |
| --- | --- |
| HR-01 | Nhân viên / Tiếp nhận |
| HR-02 | Nghỉ việc / Bàn giao |
| HR-03 | Duyệt cập nhật hồ sơ |
| HR-04 | Cảnh báo hợp đồng |
| HR-05 | Thống kê HR |
| HR-06 | Hợp đồng của nhân viên |
| HR-07 | Lịch sử công tác |
| HR-08 | Danh sách phòng ban |
| HR-09 | Danh sách chức vụ |
| HR-10 | Tiếp nhận nhân viên Full-time |
| HR-11 | Tiếp nhận nhân viên Part-time |
| HR-12 | Sửa hồ sơ nhân viên |
| HR-13 | Chi tiết nhân viên Full-time |
| HR-14 | Chi tiết nhân viên Part-time |
| HR-15 | Cập nhật lương Full-time |
| HR-16 | Cập nhật đơn giá Part-time |
| HR-17 | Thêm hợp đồng |
| HR-18 | Sửa hợp đồng |
| HR-19 | Gia hạn hợp đồng |
| HR-20 | Phân công / Điều chuyển |
| HR-21 | Thêm phòng ban |
| HR-22 | Sửa phòng ban |
| HR-23 | Thêm chức vụ |
| HR-24 | Sửa chức vụ |
| HR-25 | Tạo hồ sơ nghỉ việc |
| HR-26 | Cập nhật ngày nghỉ |
| HR-27 | Cập nhật hạng mục bàn giao |
| HR-28 | Đối chiếu đề xuất cập nhật hồ sơ |
| HR-29 | Chấp thuận cập nhật hồ sơ |
| HR-30 | Từ chối yêu cầu |
| HR-31 | Yêu cầu bổ sung |
| HR-32 | Chọn minh chứng |
| HR-33 | Cập nhật trạng thái cảnh báo |
| HR-34 | Xác nhận khóa hồ sơ |
| HR-35 | Xác nhận xóa nhân viên |
| HR-36 | Chọn vị trí xuất Excel |
| HR-37 | Xác nhận hoàn tất nghỉ việc |
| HR-38 | Xác nhận ngừng hoạt động phòng ban |
| HR-39 | Xác nhận ngừng hoạt động chức vụ |
| HR-40 | Chọn vị trí lưu minh chứng |
| HR-41 | Thông báo thiếu trường bắt buộc |
| HR-42 | Danh sách nhân viên không có kết quả |
| HR-43 | Thông báo không kết nối được HR API |
| HR-44 | Kết quả Quét ngay cảnh báo |
| HR-45 | Hồ sơ nghỉ việc cần Manager xác nhận |
| HR-46 | Đề xuất có hồ sơ gốc đã thay đổi |
| HR-47 | Bộ lọc hợp đồng sắp hết hạn |

## 1. Các màn hình và tab chính

### 1.1. Nhân viên / Tiếp nhận

Cách mở: MainForm → Employee → tab Nhân viên / Tiếp nhận

![Hình HR-01. Nhân viên / Tiếp nhận](hr-winforms-images/HR_01_nhan_vien.png)

*Hình HR-01. Nhân viên / Tiếp nhận*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã, tên, email, điện thoại, CCCD | TextBox | Nhập từ khóa; chưa tự tải dữ liệu khi chỉ gõ. | Văn bản, tối đa 32767 ký tự | Rỗng | — |
| 2 | Tìm kiếm | Button | Áp dụng từ khóa và quay về trang 1. | — | — | — |
| 3 | Làm mới | Button | Xóa từ khóa, tải trang 1. | — | — | — |
| 4 | Thêm / Tiếp nhận | Button | Mở form tiếp nhận nhân viên. | — | — | — |
| 5 | Sửa hồ sơ | Button | Sửa nhân viên được chọn. | — | — | — |
| 6 | Xem chi tiết | Button | Mở hồ sơ chỉ đọc. | — | — | — |
| 7 | Cập nhật lương | Button | Mở form lương theo loại nhân viên. | — | — | — |
| 8 | Khóa hồ sơ | Button | Yêu cầu xác nhận trước khi khóa. | — | — | — |
| 9 | Xóa nhân viên | Button | Yêu cầu xác nhận trước khi xóa. | — | — | — |
| 10 | Xuất Excel | Button | Xuất toàn bộ kết quả khớp bộ lọc đang áp dụng. | — | — | — |
| 11 | Danh sách nhân viên | DataGridView | 8 cột: Mã NV, Họ tên, Loại, Lương, Phòng ban, Chức vụ, Email, Trạng thái. Chọn cả dòng; chỉ đọc. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 12 | Trang trước | Button | Phân trang 20 nhân viên; nút bật/tắt theo vị trí trang. | — | — | Tự bật/tắt theo vị trí trang. |
| 13 | Trang sau | Button | Phân trang 20 nhân viên; nút bật/tắt theo vị trí trang. | — | — | Tự bật/tắt theo vị trí trang. |
| 14 | Thông tin phân trang | Label | Tổng kết quả, số trang và phản hồi thao tác. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 15 | Thông báo trạng thái | Label | Tổng kết quả, số trang và phản hồi thao tác. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 16 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 17 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 18 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 19 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Tìm kiếm | Click → ReloadAsync | Đọc từ khóa đã Trim, đặt trang 1, gọi API và bind lại bảng. |
| 2 | Nhấn Enter trong ô từ khóa | KeyDown | Thực hiện tìm kiếm; SuppressKeyPress tránh xử lý Enter mặc định. |
| 3 | Nhấp Làm mới | Click | Xóa ô tìm kiếm và bộ lọc, tải trang 1. |
| 4 | Nhấp một dòng | Chọn dòng của DataGridView | Đổi bản ghi dùng cho các lệnh; không tự mở form và không lưu dữ liệu. |
| 5 | Nhấp đúp dòng dữ liệu | CellDoubleClick → DetailsAsync | Mở chi tiết; bỏ qua tiêu đề bảng có RowIndex < 0. |
| 6 | Nhấp Thêm / Tiếp nhận | Click → EditAsync(null) | Tải danh mục đang hoạt động và mở form tiếp nhận. |
| 7 | Nhấp Sửa hồ sơ / Xem chi tiết / Cập nhật lương | Click → EditAsync / DetailsAsync / UpdateSalaryAsync | Đọc lại nhân viên từ API trước khi mở form tương ứng. |
| 8 | Nhấp Khóa hồ sơ / Xóa nhân viên | Click → LockAsync / DeleteAsync | Kiểm tra dòng chọn, mở xác nhận; chỉ gửi API sau khi đồng ý. |
| 9 | Nhấp Xuất Excel | Click → ExportAsync | Nếu từ khóa vừa gõ chưa được áp dụng thì báo lỗi; nếu đúng thì mở hộp lưu Excel. |
| 10 | Nhấp Trang trước / Trang sau | Click → ReloadAsync | Đổi số trang và tải dữ liệu; nếu trang cuối bị rỗng thì lùi về trang hợp lệ. |
| 11 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 12 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Điều kiện thực hiện: HR API có thể truy cập; nên có ít nhất một nhân viên và có hơn 20 nhân viên nếu muốn minh họa phân trang.

Ghi chú: Chụp cả thanh menu chính, 5 tab HR, thanh công cụ, bảng và chân phân trang. Đây cũng là ảnh tổng quan không gian HR, không cần một ảnh tổng quan trùng lặp.

### 1.2. Nghỉ việc / Bàn giao

Cách mở: Employee → tab Nghỉ việc / Bàn giao

![Hình HR-02. Nghỉ việc / Bàn giao](hr-winforms-images/HR_02_nghi_viec_ban_giao.png)

*Hình HR-02. Nghỉ việc / Bàn giao*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Danh sách hồ sơ nghỉ việc | ComboBox | Chọn một hồ sơ; giữ lại lựa chọn cũ sau làm mới nếu còn tồn tại. | Danh sách hồ sơ nghỉ việc | Bản ghi đầu tiên khi tải | — |
| 2 | Làm mới | Button | Tải lại hồ sơ nghỉ việc. | — | — | — |
| 3 | Tạo hồ sơ nghỉ | Button | Mở form tạo hồ sơ và checklist. | — | — | — |
| 4 | Sửa ngày nghỉ | Button | Mở form cập nhật ngày làm việc cuối. | — | — | — |
| 5 | Cập nhật bàn giao | Button | Sửa hạng mục đang chọn qua form riêng. | — | — | — |
| 6 | Gửi Manager | Button | Gửi yêu cầu xác nhận khi hồ sơ đủ điều kiện; không mở form duyệt Manager. | — | — | Chỉ bật khi đủ điều kiện gửi Manager. |
| 7 | Xác nhận nghỉ việc | Button | Kiểm tra điều kiện và mở xác nhận. | — | — | — |
| 8 | Checklist bàn giao | DataGridView | Hạng mục, Bắt buộc, Hoàn thành, Ghi chú, Thời điểm. Bảng chỉ đọc, kể cả các ô dạng checkbox. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 9 | Trạng thái hồ sơ | Label | Trạng thái xử lý, ngày cuối, số mục bắt buộc hoàn tất và thông tin Manager. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 10 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 11 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 12 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 13 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Làm mới | Click → ReloadAsync | Tải danh sách và hiển thị hồ sơ đang chọn hoặc hồ sơ đầu. |
| 2 | Chọn hồ sơ khác trong danh sách | SelectionChangeCommitted → ShowRecord | Đổi checklist, trạng thái và điều kiện bật nút Gửi Manager. |
| 3 | Nhấp Tạo hồ sơ nghỉ / Sửa ngày nghỉ | Click → StartAsync / EditDateAsync | Mở form tương ứng; hồ sơ hoàn tất không được sửa ngày. |
| 4 | Chọn dòng checklist rồi nhấp Cập nhật bàn giao | Click → ChecklistAsync | Mở form với trạng thái hoàn thành và ghi chú hiện có. |
| 5 | Nhấp Gửi Manager | Click → RequestApprovalAsync | Gửi ExpectedVersion tới API rồi tải lại. Chỉ bật khi cần Manager, chưa được xác nhận, ProcessStatus=IN_PROGRESS và có ProcessId/ProcessVersion. |
| 6 | Nhấp Xác nhận nghỉ việc | Click → CompleteAsync | Kiểm tra trạng thái IN_PROGRESS, đã đến ngày cuối theo UTC, đủ mục bắt buộc và đã có Manager nếu yêu cầu; sau đó mới mở xác nhận. |
| 7 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 8 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Điều kiện thực hiện: Có hồ sơ nghỉ việc và ít nhất một hạng mục bàn giao.

Ghi chú: Không nhấp trực tiếp ô Hoàn thành trong bảng để chỉnh dữ liệu; phải dùng nút Cập nhật bàn giao.

### 1.3. Duyệt cập nhật hồ sơ

Cách mở: Employee → tab Duyệt cập nhật hồ sơ

![Hình HR-03. Duyệt cập nhật hồ sơ](hr-winforms-images/HR_03_duyet_ho_so.png)

*Hình HR-03. Duyệt cập nhật hồ sơ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bộ lọc trạng thái | ComboBox | PENDING, Cần bổ sung, APPROVED, REJECTED, CANCELLED, Tất cả trạng thái. | PENDING; Cần bổ sung; APPROVED; REJECTED; CANCELLED; Tất cả trạng thái | PENDING | — |
| 2 | Làm mới | Button | Tải lại yêu cầu theo bộ lọc; xóa bộ nhớ các phiên bản đã xem. | — | — | — |
| 3 | Xem đề xuất | Button | Đối chiếu hồ sơ hiện tại với đề xuất. | — | — | — |
| 4 | Tải minh chứng | Button | Chọn minh chứng rồi chọn nơi lưu. | — | — | — |
| 5 | Chấp thuận | Button | Mở 3 biến thể form quyết định. | — | — | — |
| 6 | Từ chối | Button | Mở 3 biến thể form quyết định. | — | — | — |
| 7 | Yêu cầu bổ sung | Button | Mở 3 biến thể form quyết định. | — | — | — |
| 8 | Danh sách yêu cầu | DataGridView | Họ tên đề xuất, Trạng thái, Ngày gửi, Lý do xử lý; bảng chỉ đọc. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 9 | Thông báo | Label | Số yêu cầu và hướng dẫn xử lý. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 10 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 11 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 12 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 13 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn bộ lọc | SelectionChangeCommitted → ReloadAsync | Tự tải danh sách theo trạng thái vừa chọn. |
| 2 | Nhấp Làm mới | Click → ReloadAsync | Tải lại; phải xem lại đề xuất trước khi chấp thuận sau lần làm mới. |
| 3 | Chọn dòng rồi nhấp Xem đề xuất | Click → ViewAsync | Lấy yêu cầu và hồ sơ hiện tại, mở form đối chiếu; ghi nhớ phiên bản sau khi đóng form. |
| 4 | Nhấp Tải minh chứng | Click → DownloadAsync | Chỉ tiếp tục nếu yêu cầu có tệp; mở form chọn tệp. |
| 5 | Nhấp Chấp thuận | Click → ReviewAsync("APPROVE") | Phải PENDING, đã xem đề xuất và hồ sơ gốc chưa bị thay đổi. |
| 6 | Nhấp Từ chối / Yêu cầu bổ sung | Click → ReviewAsync | Phải PENDING; mở form bắt buộc lý do. Không có điều kiện đã xem giống nhánh chấp thuận trong code hiện tại. |
| 7 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 8 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Điều kiện thực hiện: Có yêu cầu cập nhật do nhân viên gửi; nếu duyệt cần một nhân viên xử lý ACTIVE khác người gửi.

Ghi chú: WinForms HR hiện có trang xét duyệt; không có form nhân viên tự gửi đề nghị trong bộ Controls/HR này. Không đưa trang web cá nhân vào bộ ảnh WinForms.

### 1.4. Cảnh báo hợp đồng

Cách mở: Employee → tab Cảnh báo hợp đồng

![Hình HR-04. Cảnh báo hợp đồng](hr-winforms-images/HR_04_canh_bao_hop_dong.png)

*Hình HR-04. Cảnh báo hợp đồng*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bộ lọc trạng thái | ComboBox | Tất cả trạng thái, NEW, VIEWED, PROCESSING. | Tất cả trạng thái; NEW; VIEWED; PROCESSING | Tất cả trạng thái | — |
| 2 | Làm mới | Button | Chỉ tải lại danh sách; không phải lệnh quét. | — | — | — |
| 3 | Quét ngay | Button | Yêu cầu backend kiểm tra các hợp đồng đủ điều kiện. | — | — | — |
| 4 | Cập nhật trạng thái | Button | Mở form trạng thái của cảnh báo được chọn. | — | — | — |
| 5 | Danh sách cảnh báo | DataGridView | Mã NV, Họ tên, Hợp đồng, Hết hạn, Còn ngày, Chu kỳ hiện tại, Trạng thái. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 6 | Trang trước | Button | 20 cảnh báo/trang, số trang và tổng số. | — | — | Tự bật/tắt theo vị trí trang. |
| 7 | Trang sau | Button | 20 cảnh báo/trang, số trang và tổng số. | — | — | Tự bật/tắt theo vị trí trang. |
| 8 | Thông tin phân trang | Label | 20 cảnh báo/trang, số trang và tổng số. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 9 | Thông báo | Label | Hướng dẫn hoặc kết quả quét. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 10 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 11 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 12 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 13 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Đổi bộ lọc / nhấp Làm mới | SelectionChangeCommitted / Click | Về trang 1 rồi tải API theo bộ lọc. |
| 2 | Nhấp Quét ngay | Click → ScanAsync | POST scan, đặt bộ lọc tất cả và trang 1; hiển thị ngày quét, số kiểm tra/tạo mới/bỏ qua/lỗi. |
| 3 | Chọn dòng rồi nhấp Cập nhật trạng thái | Click → UpdateAsync | Mở form chọn NEW/VIEWED/PROCESSING. |
| 4 | Nhấp Trang trước / Trang sau | Click | Đổi trang và tải lại; tự lùi trang nếu hết kết quả. |
| 5 | Bảng hiển thị ngày | CellFormatting | DateOnly được định dạng dd/MM/yyyy; không phải thao tác lưu. |
| 6 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 7 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Điều kiện thực hiện: Có hợp đồng thỏa điều kiện cảnh báo và dữ liệu cảnh báo tương ứng.

Ghi chú: Các bộ lọc nhân viên và khoảng ngày của web không có trên thanh công cụ WinForms này.

### 1.5. Thống kê HR

Cách mở: Employee → tab Thống kê HR

![Hình HR-05. Thống kê HR](hr-winforms-images/HR_05_thong_ke_hr.png)

*Hình HR-05. Thống kê HR*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Thống kê nhân sự HR | Label | Tiêu đề trang. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 2 | Làm mới | Button | Lấy thống kê mới từ API. | — | — | — |
| 3 | Tổng nhân viên | Label | 6 chỉ tiêu; không phải biểu đồ hoặc bộ lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Đang hoạt động (ACTIVE) | Label | 6 chỉ tiêu; không phải biểu đồ hoặc bộ lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 5 | Đã khóa (LOCKED) | Label | 6 chỉ tiêu; không phải biểu đồ hoặc bộ lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Đã nghỉ việc (RESIGNED) | Label | 6 chỉ tiêu; không phải biểu đồ hoặc bộ lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Full-time | Label | 6 chỉ tiêu; không phải biểu đồ hoặc bộ lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 8 | Part-time | Label | 6 chỉ tiêu; không phải biểu đồ hoặc bộ lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 9 | Cập nhật lúc | Label | Thời gian làm mới thành công. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 10 | Phạm vi thống kê | Label | Bao gồm nhân viên đã nghỉ, loại trừ hồ sơ đã xóa; Full-time/Part-time tính trên mọi trạng thái. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 11 | Thông báo | Label | Hướng dẫn và lỗi kết nối. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 12 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 13 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 14 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 15 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Mở trang lần đầu | OnLoad của HrPageControl → ReloadAsync | Tự lấy 6 chỉ tiêu từ employees/statistics. |
| 2 | Nhấp Làm mới | Click → ReloadAsync | Đặt số về dấu —, tải API; thành công mới điền số và giờ cập nhật. |
| 3 | Nhấp thẻ thống kê | Không có handler Click riêng | Chỉ xem; không tự lọc hay điều hướng khi bấm thẻ. |
| 4 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |

Điều kiện thực hiện: Nên có dữ liệu nhân viên ở nhiều loại/trạng thái để minh họa.

Ghi chú: Nếu tải lỗi, dấu — nghĩa là chưa có số liệu; không diễn giải thành 0.

### 1.6. Hợp đồng của nhân viên

Cách mở: MainForm → Contracts and Work → tab Hợp đồng

![Hình HR-06. Hợp đồng của nhân viên](hr-winforms-images/HR_06_hop_dong.png)

*Hình HR-06. Hợp đồng của nhân viên*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Nhân viên | ComboBox | Chọn nhân viên để xem hợp đồng và lịch sử. | Danh sách nhân viên | Bản ghi đầu tiên khi tải | — |
| 2 | Làm mới | Button | Tải toàn bộ danh sách nhân viên và chi tiết. | — | — | — |
| 3 | Thêm hợp đồng | Button | Mở các form nghiệp vụ. | — | — | — |
| 4 | Sửa hợp đồng | Button | Mở các form nghiệp vụ. | — | — | — |
| 5 | Gia hạn | Button | Mở các form nghiệp vụ. | — | — | — |
| 6 | Phân công / Điều chuyển | Button | Mở các form nghiệp vụ. | — | — | — |
| 7 | Lọc hợp đồng | ComboBox | 7 lựa chọn: Tất cả; Đang hiệu lực; Sắp hết hạn 0–30 ngày; Đã hết hạn; Chưa bắt đầu; Đã chấm dứt; Đã hủy. | Tất cả; Đang hiệu lực (gồm sắp hết hạn); Sắp hết hạn (0–30 ngày); Đã hết hạn; Chưa bắt đầu; Đã chấm dứt; Đã hủy | Tất cả | — |
| 8 | Hợp đồng / Lịch sử công tác | TabControl | Đổi vùng dữ liệu đang xem. | Các tab có trên giao diện | Hợp đồng | — |
| 9 | Hợp đồng | DataGridView | Số hợp đồng, Loại, Bắt đầu, Kết thúc, Trạng thái quản lý, Tình trạng theo ngày, Thời hạn, Ghi chú. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 10 | Tổng quan hợp đồng | Label | Tổng quan luôn dựa trên toàn bộ hợp đồng, kể cả khi lọc bảng. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 11 | Số hợp đồng hiển thị | Label | Tổng quan luôn dựa trên toàn bộ hợp đồng, kể cả khi lọc bảng. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 12 | Chú giải trạng thái hợp đồng | Label | Tổng quan luôn dựa trên toàn bộ hợp đồng, kể cả khi lọc bảng. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 13 | Thông báo trạng thái | Label | Tổng quan luôn dựa trên toàn bộ hợp đồng, kể cả khi lọc bảng. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 14 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 15 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 16 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn nhân viên | SelectionChangeCommitted → LoadDetailsAsync | Xóa chi tiết nhân viên cũ, tải hợp đồng và lịch sử của nhân viên vừa chọn. |
| 2 | Nhấp Làm mới | Click → ReloadAsync | Nạp lại danh sách, cố giữ nhân viên đã chọn và tính lại ngày đối chiếu. |
| 3 | Chọn bộ lọc hợp đồng | SelectionChangeCommitted → ApplyContractFilter | Lọc dữ liệu đã tải trong bộ nhớ; không gọi lại API riêng cho thao tác lọc. |
| 4 | Nhấp Thêm / Sửa / Gia hạn | Click → EditContractAsync | Mở biến thể phù hợp sau khi kiểm tra nhân viên và hợp đồng. |
| 5 | Nhấp Phân công / Điều chuyển | Click → AssignmentAsync | Lấy danh mục và mở form phân công. |
| 6 | Nhấp tab Hợp đồng / Lịch sử công tác | Chuyển tab mặc định của TabControl | Đổi bảng đang hiển thị; không có handler tải riêng khi đổi tab. |
| 7 | Hiển thị ngày / trạng thái | CellFormatting | Định dạng ngày, đổi nhãn quản lý và tô màu tình trạng theo ngày; không thay dữ liệu backend. |
| 8 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |

Điều kiện thực hiện: Có nhân viên và hợp đồng; muốn mở sửa/gia hạn phải có hợp đồng quản lý ACTIVE.

Ghi chú: Chụp cả thông tin tổng quan và chú giải. ACTIVE là trạng thái quản lý, không đồng nghĩa mọi ngày đều còn hiệu lực.

### 1.7. Lịch sử công tác

Cách mở: Contracts and Work → chọn nhân viên → tab Lịch sử công tác

![Hình HR-07. Lịch sử công tác](hr-winforms-images/HR_07_lich_su_cong_tac.png)

*Hình HR-07. Lịch sử công tác*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Chọn nhân viên | ComboBox | Dùng chung thanh công cụ của màn hình hợp đồng. | Danh sách nhân viên | Bản ghi đầu tiên khi tải | — |
| 2 | Hợp đồng / Lịch sử công tác | TabControl | Dùng chung thanh công cụ của màn hình hợp đồng. | Các tab có trên giao diện | Hợp đồng | — |
| 3 | Lịch sử công tác | DataGridView | Phòng ban, Chức vụ, Từ ngày, Đến ngày, Ghi chú; chỉ đọc. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 4 | Phân công / Điều chuyển | Button | Tạo một bản ghi phân công mới, không sửa trực tiếp dòng lịch sử. | — | — | — |
| 5 | Thông báo | Label | Ngày đối chiếu và kết quả tải. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 7 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 8 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp tab Lịch sử công tác | Chuyển tab mặc định | Xem dữ liệu được tải cùng hợp đồng. |
| 2 | Chọn nhân viên khác | SelectionChangeCommitted | Tải lại cả hai bảng cho nhân viên đó. |
| 3 | Nhấp Phân công / Điều chuyển | Click → AssignmentAsync | Mở form rồi tải lại chi tiết sau lưu. |
| 4 | Nhấp / nhấp đúp dòng lịch sử | Không có handler mở form riêng | Chỉ chọn dòng; không mở form sửa lịch sử bằng nhấp đúp. |
| 5 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |

Điều kiện thực hiện: Nhân viên có ít nhất một bản ghi công tác.

Ghi chú: Bộ lọc hợp đồng không lọc bảng lịch sử công tác.

### 1.8. Danh sách phòng ban

Cách mở: MainForm → Organization → tab Phòng ban

![Hình HR-08. Danh sách phòng ban](hr-winforms-images/HR_08_phong_ban.png)

*Hình HR-08. Danh sách phòng ban*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Phòng ban / Chức vụ | TabControl | Tab đang chọn quyết định đối tượng của nút Thêm, Sửa, Ngừng hoạt động. | Các tab có trên giao diện | Phòng ban | — |
| 2 | Làm mới | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 3 | Thêm | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 4 | Sửa | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 5 | Ngừng hoạt động | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 6 | Thông báo | Label | Số phòng ban, số chức vụ; nhắc chức vụ không phải quyền đăng nhập. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Phòng ban | DataGridView | Mã, Phòng ban, Mô tả, Trạng thái; chọn dòng, chỉ đọc. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 8 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 9 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 10 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp tab | Chuyển tab mặc định | Đổi bảng; không có handler tải riêng cho SelectedIndexChanged. |
| 2 | Nhấp Làm mới | Click → ReloadAsync | Tải song song departments và positions rồi bind hai bảng. |
| 3 | Nhấp Thêm / chọn dòng rồi nhấp Sửa | Click → EditAsync | Kiểm tra tab để mở form phòng ban hoặc chức vụ. |
| 4 | Chọn dòng rồi nhấp Ngừng hoạt động | Click → DeactivateAsync | Mở xác nhận cho đối tượng trong tab hiện tại, đồng ý mới gửi API. |
| 5 | Nhấp đúp dòng | Không có handler CellDoubleClick riêng | Không tự mở form sửa; dùng nút Sửa. |
| 6 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |

Điều kiện thực hiện: Có phòng ban để minh họa sửa/ngừng hoạt động.

Ghi chú: WinForms hiện hiển thị bảng; không có TreeView cây tổ chức như trang web.

### 1.9. Danh sách chức vụ

Cách mở: Organization → tab Chức vụ

![Hình HR-09. Danh sách chức vụ](hr-winforms-images/HR_09_chuc_vu.png)

*Hình HR-09. Danh sách chức vụ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Phòng ban / Chức vụ | TabControl | Tab đang chọn quyết định đối tượng của nút Thêm, Sửa, Ngừng hoạt động. | Các tab có trên giao diện | Phòng ban | — |
| 2 | Làm mới | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 3 | Thêm | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 4 | Sửa | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 5 | Ngừng hoạt động | Button | Bộ lệnh dùng chung cho hai tab. | — | — | — |
| 6 | Thông báo | Label | Số phòng ban, số chức vụ; nhắc chức vụ không phải quyền đăng nhập. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Chức vụ | DataGridView | Mã, Chức vụ, Cấp bậc, Mô tả, Trạng thái; chỉ đọc. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 8 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 9 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 10 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp tab | Chuyển tab mặc định | Đổi bảng; không có handler tải riêng cho SelectedIndexChanged. |
| 2 | Nhấp Làm mới | Click → ReloadAsync | Tải song song departments và positions rồi bind hai bảng. |
| 3 | Nhấp Thêm / chọn dòng rồi nhấp Sửa | Click → EditAsync | Kiểm tra tab để mở form phòng ban hoặc chức vụ. |
| 4 | Chọn dòng rồi nhấp Ngừng hoạt động | Click → DeactivateAsync | Mở xác nhận cho đối tượng trong tab hiện tại, đồng ý mới gửi API. |
| 5 | Nhấp đúp dòng | Không có handler CellDoubleClick riêng | Không tự mở form sửa; dùng nút Sửa. |
| 6 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |

Điều kiện thực hiện: Có chức vụ với cấp bậc được phân loại.

## 2. Các form nghiệp vụ

### 2.1. Tiếp nhận nhân viên Full-time

Cách mở: Employee → Nhân viên / Tiếp nhận → Thêm / Tiếp nhận → chọn loại nhân viên

![Hình HR-10. Tiếp nhận nhân viên Full-time](hr-winforms-images/HR_10_tiep_nhan_full_time.png)

*Hình HR-10. Tiếp nhận nhân viên Full-time*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã nhân viên * | TextBox | Tối đa 20 ký tự. | Văn bản, tối đa 20 ký tự | Rỗng | — |
| 2 | Họ tên * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 150 ký tự | Rỗng | — |
| 3 | Ngày sinh * | DateTimePicker | Chọn ngày từ 01/01/1900; không có handler tính tuổi ngay khi chọn. | Ngày hợp lệ từ 01/01/1900 | 01/01/2000 | — |
| 4 | Giới tính | ComboBox | Lựa chọn Male/Female/Other như nhãn hiện tại trong code. | Male; Female; Other | Other | UI hiện dùng nhãn tiếng Anh. |
| 5 | Email * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 200 ký tự | Rỗng | — |
| 6 | Điện thoại * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 20 ký tự | Rỗng | — |
| 7 | CCCD/CMND * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 12 ký tự | Rỗng | — |
| 8 | Địa chỉ | TextBox | Không bắt buộc, tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Rỗng | — |
| 9 | Lương cơ bản full-time (VND/tháng) | NumericUpDown | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Số ≥ 0; 2 chữ số thập phân | 0 | Dữ liệu lương phân biệt VND/tháng và VND/giờ. |
| 10 | Lương part-time (VND/giờ) | NumericUpDown | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Số ≥ 0; 2 chữ số thập phân | 0 | Dữ liệu lương phân biệt VND/tháng và VND/giờ. |
| 11 | Loại nhân viên | ComboBox | Full-time hoặc Part-time. | FULL_TIME; PART_TIME | Full-time | — |
| 12 | Phòng ban * | ComboBox | Danh mục ACTIVE. | Phòng ban ACTIVE | Phòng ban ACTIVE đầu tiên | — |
| 13 | Chức vụ * | ComboBox | Danh mục phù hợp loại nhân viên. | Chức vụ hợp lệ theo loại nhân viên | Chọn chức vụ * | Part-time khi tiếp nhận: SYS_STAFF, cấp STAFF, ACTIVE. |
| 14 | Ngày bắt đầu * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Ngày hiện tại | — |
| 15 | Ghi chú công tác | TextBox | Tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Rỗng | — |
| 16 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 17 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 18 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 19 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 20 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn loại nhân viên | SelectionChangeCommitted qua OnChoiceChanged | Nạp lại danh sách chức vụ; khi tiếp nhận Part-time chỉ dùng chức vụ ACTIVE cấp STAFF có mã SYS_STAFF (defaultStaffOnlyForPartTime=true). Không có handler tự ẩn một trong hai ô lương. |
| 2 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 3 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST onboarding, bao gồm hồ sơ, ngày bắt đầu, phòng ban và chức vụ. Chỉ gửi trường lương đúng loại nhân viên. |
| 4 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 5 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có ít nhất một phòng ban ACTIVE và một chức vụ ACTIVE; tiếp nhận Part-time cần chức vụ mặc định SYS_STAFF, cấp STAFF và trạng thái ACTIVE.

Ghi chú: Full-time và Part-time là hai tình huống của cùng một form C#.

### 2.2. Tiếp nhận nhân viên Part-time

Cách mở: Employee → Nhân viên / Tiếp nhận → Thêm / Tiếp nhận → chọn loại nhân viên

![Hình HR-11. Tiếp nhận nhân viên Part-time](hr-winforms-images/HR_11_tiep_nhan_part_time.png)

*Hình HR-11. Tiếp nhận nhân viên Part-time*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã nhân viên * | TextBox | Tối đa 20 ký tự. | Văn bản, tối đa 20 ký tự | Rỗng | — |
| 2 | Họ tên * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 150 ký tự | Rỗng | — |
| 3 | Ngày sinh * | DateTimePicker | Chọn ngày từ 01/01/1900; không có handler tính tuổi ngay khi chọn. | Ngày hợp lệ từ 01/01/1900 | 01/01/2000 | — |
| 4 | Giới tính | ComboBox | Lựa chọn Male/Female/Other như nhãn hiện tại trong code. | Male; Female; Other | Other | UI hiện dùng nhãn tiếng Anh. |
| 5 | Email * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 200 ký tự | Rỗng | — |
| 6 | Điện thoại * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 20 ký tự | Rỗng | — |
| 7 | CCCD/CMND * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 12 ký tự | Rỗng | — |
| 8 | Địa chỉ | TextBox | Không bắt buộc, tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Rỗng | — |
| 9 | Lương cơ bản full-time (VND/tháng) | NumericUpDown | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Số ≥ 0; 2 chữ số thập phân | 0 | Dữ liệu lương phân biệt VND/tháng và VND/giờ. |
| 10 | Lương part-time (VND/giờ) | NumericUpDown | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Số ≥ 0; 2 chữ số thập phân | 0 | Dữ liệu lương phân biệt VND/tháng và VND/giờ. |
| 11 | Loại nhân viên | ComboBox | Full-time hoặc Part-time. | FULL_TIME; PART_TIME | Full-time | — |
| 12 | Phòng ban * | ComboBox | Danh mục ACTIVE. | Phòng ban ACTIVE | Phòng ban ACTIVE đầu tiên | — |
| 13 | Chức vụ * | ComboBox | Danh mục phù hợp loại nhân viên. | Chức vụ hợp lệ theo loại nhân viên | Chọn chức vụ * | Part-time khi tiếp nhận: SYS_STAFF, cấp STAFF, ACTIVE. |
| 14 | Ngày bắt đầu * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Ngày hiện tại | — |
| 15 | Ghi chú công tác | TextBox | Tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Rỗng | — |
| 16 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 17 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 18 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 19 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 20 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn loại nhân viên | SelectionChangeCommitted qua OnChoiceChanged | Nạp lại danh sách chức vụ; khi tiếp nhận Part-time chỉ dùng chức vụ ACTIVE cấp STAFF có mã SYS_STAFF (defaultStaffOnlyForPartTime=true). Không có handler tự ẩn một trong hai ô lương. |
| 2 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 3 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST onboarding, bao gồm hồ sơ, ngày bắt đầu, phòng ban và chức vụ. Chỉ gửi trường lương đúng loại nhân viên. |
| 4 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 5 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có ít nhất một phòng ban ACTIVE và một chức vụ ACTIVE; tiếp nhận Part-time cần chức vụ mặc định SYS_STAFF, cấp STAFF và trạng thái ACTIVE.

Ghi chú: Full-time và Part-time là hai tình huống của cùng một form C#.

### 2.3. Sửa hồ sơ nhân viên

Cách mở: Chọn nhân viên → Sửa hồ sơ

![Hình HR-12. Sửa hồ sơ nhân viên](hr-winforms-images/HR_12_sua_ho_so.png)

*Hình HR-12. Sửa hồ sơ nhân viên*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Họ tên * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 150 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 2 | Ngày sinh * | DateTimePicker | Chọn ngày từ 01/01/1900; không có handler tính tuổi ngay khi chọn. | Ngày hợp lệ từ 01/01/1900 | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Giới tính | ComboBox | Lựa chọn Male/Female/Other như nhãn hiện tại trong code. | Male; Female; Other | Theo hồ sơ / bản ghi đang mở | UI hiện dùng nhãn tiếng Anh. |
| 4 | Email * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 200 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 5 | Điện thoại * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 20 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 6 | CCCD/CMND * | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 12 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 7 | Địa chỉ | TextBox | Không bắt buộc, tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 8 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 9 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 10 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 11 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 12 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT employees/{id} với thông tin cá nhân, sau đó tải lại danh sách. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Đã chọn một nhân viên.

Ghi chú: Form sửa không có trường Mã nhân viên, Loại nhân viên, Lương, Phòng ban hoặc Chức vụ. Lương và phân công có lệnh riêng.

### 2.4. Chi tiết nhân viên Full-time

Cách mở: Chọn nhân viên đúng loại → Xem chi tiết hoặc nhấp đúp dòng

![Hình HR-13. Chi tiết nhân viên Full-time](hr-winforms-images/HR_13_chi_tiet_full_time.png)

*Hình HR-13. Chi tiết nhân viên Full-time*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | ID hệ thống (GUID) | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 2 | Mã nhân viên | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 3 | Trạng thái | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 4 | Họ và tên | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 5 | Ngày sinh | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 6 | Giới tính | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 7 | CCCD/CMND | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 8 | Điện thoại | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 9 | Email | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 10 | Địa chỉ | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 11 | Loại nhân viên | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 12 | Lương cơ bản / Đơn giá giờ | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 13 | Phòng ban | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 14 | Chức vụ | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 15 | 01/10/2026 09:00 | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 16 | 21/10/2026 09:00 | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 17 | Đóng | Button | Thoát form; dùng cho cả AcceptButton và CancelButton. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn văn bản / Ctrl+C | Hành vi mặc định TextBox chỉ đọc | Sao chép thông tin; không sửa và không ghi DB. |
| 2 | Cuộn form | Panel.AutoScroll | Xem thêm các nhóm thông tin nếu chưa vừa cửa sổ. |
| 3 | Nhấp Đóng / Enter / Esc | DialogResult và AcceptButton/CancelButton | Đóng form, không lưu. |

Điều kiện thực hiện: Đã chọn một nhân viên đúng loại cần minh họa.

Ghi chú: Ảnh Full-time thể hiện VND/tháng; ảnh Part-time thể hiện VND/giờ. Đây là cùng lớp EmployeeDetailsForm, không phải hai form riêng.

### 2.5. Chi tiết nhân viên Part-time

Cách mở: Chọn nhân viên đúng loại → Xem chi tiết hoặc nhấp đúp dòng

![Hình HR-14. Chi tiết nhân viên Part-time](hr-winforms-images/HR_14_chi_tiet_part_time.png)

*Hình HR-14. Chi tiết nhân viên Part-time*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | ID hệ thống (GUID) | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 2 | Mã nhân viên | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 3 | Trạng thái | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 4 | Họ và tên | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 5 | Ngày sinh | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 6 | Giới tính | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 7 | CCCD/CMND | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 8 | Điện thoại | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 9 | Email | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 10 | Địa chỉ | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 11 | Loại nhân viên | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 12 | Lương cơ bản / Đơn giá giờ | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 13 | Phòng ban | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 14 | Chức vụ | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 15 | 01/10/2026 09:00 | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 16 | 21/10/2026 09:00 | TextBox | Hiển thị và cho phép chọn/sao chép; không chỉnh sửa tại đây. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 17 | Đóng | Button | Thoát form; dùng cho cả AcceptButton và CancelButton. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn văn bản / Ctrl+C | Hành vi mặc định TextBox chỉ đọc | Sao chép thông tin; không sửa và không ghi DB. |
| 2 | Cuộn form | Panel.AutoScroll | Xem thêm các nhóm thông tin nếu chưa vừa cửa sổ. |
| 3 | Nhấp Đóng / Enter / Esc | DialogResult và AcceptButton/CancelButton | Đóng form, không lưu. |

Điều kiện thực hiện: Đã chọn một nhân viên đúng loại cần minh họa.

Ghi chú: Ảnh Full-time thể hiện VND/tháng; ảnh Part-time thể hiện VND/giờ. Đây là cùng lớp EmployeeDetailsForm, không phải hai form riêng.

### 2.6. Cập nhật lương Full-time

Cách mở: Chọn nhân viên đúng loại → Cập nhật lương

![Hình HR-15. Cập nhật lương Full-time](hr-winforms-images/HR_15_luong_full_time.png)

*Hình HR-15. Cập nhật lương Full-time*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Lương cơ bản full-time (VND/tháng) | NumericUpDown | Số không âm, 2 chữ số thập phân; giá trị ban đầu lấy từ hồ sơ mới nhất. | Số ≥ 0; 2 chữ số thập phân | Lương / đơn giá hiện có | Dữ liệu lương phân biệt VND/tháng và VND/giờ. |
| 2 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 3 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 4 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 5 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 6 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT employees/{id}/salary; chỉ có baseSalary cho Full-time hoặc partTimeSalary cho Part-time. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Đã chọn nhân viên đúng loại.

### 2.7. Cập nhật đơn giá Part-time

Cách mở: Chọn nhân viên đúng loại → Cập nhật lương

![Hình HR-16. Cập nhật đơn giá Part-time](hr-winforms-images/HR_16_luong_part_time.png)

*Hình HR-16. Cập nhật đơn giá Part-time*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Đơn giá part-time (VND/giờ) | NumericUpDown | Số không âm, 2 chữ số thập phân; giá trị ban đầu lấy từ hồ sơ mới nhất. | Số ≥ 0; 2 chữ số thập phân | Lương / đơn giá hiện có | Dữ liệu lương phân biệt VND/tháng và VND/giờ. |
| 2 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 3 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 4 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 5 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 6 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT employees/{id}/salary; chỉ có baseSalary cho Full-time hoặc partTimeSalary cho Part-time. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Đã chọn nhân viên đúng loại.

### 2.8. Thêm hợp đồng

Cách mở: Contracts and Work → chọn nhân viên → Thêm hợp đồng

![Hình HR-17. Thêm hợp đồng](hr-winforms-images/HR_17_them_hop_dong.png)

*Hình HR-17. Thêm hợp đồng*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Số hợp đồng * | TextBox | Tối đa 50 ký tự. | Văn bản, tối đa 50 ký tự | Rỗng | — |
| 2 | Loại hợp đồng * | TextBox | Nhập văn bản, không phải ComboBox danh mục. | Văn bản, tối đa 50 ký tự | Rỗng | — |
| 3 | Ngày bắt đầu * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Ngày hiện tại | — |
| 4 | Ngày kết thúc (tùy chọn) | DateTimePicker | Bỏ tích nghĩa là không gửi ngày kết thúc. | Ngày hợp lệ từ 01/01/1900 | Chưa tích chọn | Bỏ tích để không có ngày kết thúc. |
| 5 | Ghi chú | TextBox | Tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Rỗng | — |
| 6 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 8 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 9 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 10 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Rỗng | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Số/loại hợp đồng bắt buộc; ngày kết thúc nếu có phải sau ngày bắt đầu. Nếu là hợp đồng gia hạn, ngày bắt đầu phải sau hợp đồng trước. Gửi POST employees/{id}/contracts. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Nhân viên chưa RESIGNED.

Ghi chú: Form chỉ sửa trường của hợp đồng; dữ liệu và trạng thái được backend kiểm tra lại.

### 2.9. Sửa hợp đồng

Cách mở: Contracts and Work → chọn nhân viên và hợp đồng → Sửa hợp đồng

![Hình HR-18. Sửa hợp đồng](hr-winforms-images/HR_18_sua_hop_dong.png)

*Hình HR-18. Sửa hợp đồng*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Số hợp đồng * | TextBox | Tối đa 50 ký tự. | Văn bản, tối đa 50 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 2 | Loại hợp đồng * | TextBox | Nhập văn bản, không phải ComboBox danh mục. | Văn bản, tối đa 50 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Ngày bắt đầu * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Theo hồ sơ / bản ghi đang mở | — |
| 4 | Ngày kết thúc (tùy chọn) | DateTimePicker | Bỏ tích nghĩa là không gửi ngày kết thúc. | Ngày hợp lệ từ 01/01/1900 | Theo hồ sơ / bản ghi đang mở | Bỏ tích để không có ngày kết thúc. |
| 5 | Ghi chú | TextBox | Tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 6 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 8 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 9 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 10 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Số/loại hợp đồng bắt buộc; ngày kết thúc nếu có phải sau ngày bắt đầu. Nếu là hợp đồng gia hạn, ngày bắt đầu phải sau hợp đồng trước. Gửi PUT contracts/{id}. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Nhân viên chưa RESIGNED. Hợp đồng chọn có trạng thái quản lý ACTIVE.

Ghi chú: Form chỉ sửa trường của hợp đồng; dữ liệu và trạng thái được backend kiểm tra lại.

### 2.10. Gia hạn hợp đồng

Cách mở: Contracts and Work → chọn nhân viên và hợp đồng → Gia hạn

![Hình HR-19. Gia hạn hợp đồng](hr-winforms-images/HR_19_gia_han_hop_dong.png)

*Hình HR-19. Gia hạn hợp đồng*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Số hợp đồng * | TextBox | Tối đa 50 ký tự. | Văn bản, tối đa 50 ký tự | Rỗng | — |
| 2 | Loại hợp đồng * | TextBox | Nhập văn bản, không phải ComboBox danh mục. | Văn bản, tối đa 50 ký tự | Loại hợp đồng cũ | — |
| 3 | Ngày bắt đầu * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Ngày sau khi hết hạn hợp đồng cũ | — |
| 4 | Ngày kết thúc (tùy chọn) | DateTimePicker | Bỏ tích nghĩa là không gửi ngày kết thúc. | Ngày hợp lệ từ 01/01/1900 | Chưa tích chọn | Bỏ tích để không có ngày kết thúc. |
| 5 | Ghi chú | TextBox | Tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Rỗng | — |
| 6 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 8 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 9 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 10 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Rỗng | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Số/loại hợp đồng bắt buộc; ngày kết thúc nếu có phải sau ngày bắt đầu. Nếu là hợp đồng gia hạn, ngày bắt đầu phải sau hợp đồng trước. Gửi POST employees/{id}/contracts kèm RenewalOfContractId của hợp đồng cũ. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Nhân viên chưa RESIGNED. Hợp đồng chọn có trạng thái quản lý ACTIVE. Hợp đồng cũ có ngày kết thúc xác định.

Ghi chú: Gia hạn điền sẵn loại và ngày bắt đầu kế tiếp ngày hết hạn; số hợp đồng mới để trống.

### 2.11. Phân công / Điều chuyển

Cách mở: Contracts and Work → chọn nhân viên → Phân công / Điều chuyển

![Hình HR-20. Phân công / Điều chuyển](hr-winforms-images/HR_20_phan_cong_dieu_chuyen.png)

*Hình HR-20. Phân công / Điều chuyển*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Phòng ban * | ComboBox | Chọn phòng ban ACTIVE, không để lựa chọn mặc định. | Phòng ban ACTIVE | Chọn phòng ban * | — |
| 2 | Chức vụ * | ComboBox | Danh mục lọc theo loại nhân viên. | Chức vụ hợp lệ theo loại nhân viên | Chọn chức vụ * | — |
| 3 | Ngày hiệu lực * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Ngày hiện tại | — |
| 4 | Ghi chú | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 1000 ký tự | Rỗng | — |
| 5 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 7 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 8 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 9 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST employees/{id}/work-history và tải lại hợp đồng/lịch sử. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có nhân viên và danh mục phù hợp.

Ghi chú: Không có nút sửa/xóa trực tiếp bản ghi lịch sử trong giao diện này; điều kiện nghiệp vụ còn được API kiểm tra.

### 2.12. Thêm phòng ban

Cách mở: Organization → tab Phòng ban → Thêm

![Hình HR-21. Thêm phòng ban](hr-winforms-images/HR_21_them_phong_ban.png)

*Hình HR-21. Thêm phòng ban*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã * | TextBox | Tối đa 20 ký tự; khi sửa giữ nguyên mã. | Văn bản, tối đa 20 ký tự | Rỗng | — |
| 2 | Tên * | TextBox | Tối đa 150 ký tự. | Văn bản, tối đa 150 ký tự | Rỗng | — |
| 3 | Mô tả | TextBox | Tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Rỗng | — |
| 4 | Phòng ban cha | ComboBox | Không có (cấp gốc) hoặc phòng ban khác; loại chính bản thân khỏi danh sách. | Không có hoặc phòng ban khác | Không có (cấp gốc) | — |
| 5 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 7 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 8 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 9 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Rỗng | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST departments rồi tải lại hai danh mục. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Đang chọn tab đúng đối tượng cần thêm.

Ghi chú: Phòng ban cha là ComboBox, không phải thao tác kéo thả trên cây tổ chức.

### 2.13. Sửa phòng ban

Cách mở: Organization → tab Phòng ban → chọn dòng → Sửa

![Hình HR-22. Sửa phòng ban](hr-winforms-images/HR_22_sua_phong_ban.png)

*Hình HR-22. Sửa phòng ban*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã * | TextBox | Tối đa 20 ký tự; khi sửa giữ nguyên mã. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 2 | Tên * | TextBox | Tối đa 150 ký tự. | Văn bản, tối đa 150 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Mô tả | TextBox | Tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 4 | Phòng ban cha | ComboBox | Không có (cấp gốc) hoặc phòng ban khác; loại chính bản thân khỏi danh sách. | Không có hoặc phòng ban khác | Theo hồ sơ / bản ghi đang mở | — |
| 5 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 7 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 8 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 9 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT departments/{id} rồi tải lại hai danh mục. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có dòng được chọn trong tab đúng.

Ghi chú: Phòng ban cha là ComboBox, không phải thao tác kéo thả trên cây tổ chức.

### 2.14. Thêm chức vụ

Cách mở: Organization → tab Chức vụ → Thêm

![Hình HR-23. Thêm chức vụ](hr-winforms-images/HR_23_them_chuc_vu.png)

*Hình HR-23. Thêm chức vụ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã * | TextBox | Tối đa 20 ký tự; khi sửa giữ nguyên mã. | Văn bản, tối đa 20 ký tự | Rỗng | — |
| 2 | Tên * | TextBox | Tối đa 150 ký tự. | Văn bản, tối đa 150 ký tự | Rỗng | — |
| 3 | Mô tả | TextBox | Tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Rỗng | — |
| 4 | Cấp bậc * | ComboBox | STAFF, MANAGER, DIRECTOR, EXECUTIVE; phải chọn giá trị hợp lệ. | STAFF; MANAGER; DIRECTOR; EXECUTIVE | Chọn cấp bậc * | — |
| 5 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 7 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 8 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 9 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Rỗng | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST positions rồi tải lại hai danh mục. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Đang chọn tab đúng đối tượng cần thêm.

Ghi chú: Cấp bậc dùng cho điều kiện phân công; không phải quyền đăng nhập.

### 2.15. Sửa chức vụ

Cách mở: Organization → tab Chức vụ → chọn dòng → Sửa

![Hình HR-24. Sửa chức vụ](hr-winforms-images/HR_24_sua_chuc_vu.png)

*Hình HR-24. Sửa chức vụ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mã * | TextBox | Tối đa 20 ký tự; khi sửa giữ nguyên mã. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 2 | Tên * | TextBox | Tối đa 150 ký tự. | Văn bản, tối đa 150 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Mô tả | TextBox | Tối đa 500 ký tự. | Văn bản, tối đa 500 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 4 | Cấp bậc * | ComboBox | STAFF, MANAGER, DIRECTOR, EXECUTIVE; phải chọn giá trị hợp lệ. | STAFF; MANAGER; DIRECTOR; EXECUTIVE | Theo hồ sơ / bản ghi đang mở | — |
| 5 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 6 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 7 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 8 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 9 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT positions/{id} rồi tải lại hai danh mục. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có dòng được chọn trong tab đúng.

Ghi chú: Cấp bậc dùng cho điều kiện phân công; không phải quyền đăng nhập.

### 2.16. Tạo hồ sơ nghỉ việc

Cách mở: Employee → Nghỉ việc / Bàn giao → Tạo hồ sơ nghỉ

![Hình HR-25. Tạo hồ sơ nghỉ việc](hr-winforms-images/HR_25_tao_ho_so_nghi.png)

*Hình HR-25. Tạo hồ sơ nghỉ việc*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Nhân viên * | ComboBox | Danh sách loại những nhân viên đã RESIGNED. | Nhân viên chưa RESIGNED | Nhân viên hợp lệ đầu tiên | — |
| 2 | Ngày làm việc cuối * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Ngày hiện tại | — |
| 3 | Ghi chú | TextBox | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Văn bản, tối đa 1000 ký tự | Rỗng | — |
| 4 | Bàn giao: mỗi dòng 1 mục * | TextBox | Mặc định: Bàn giao công việc; Bàn giao tài sản; Hoàn tất thủ tục. Mỗi dòng không rỗng tạo một hạng mục. | Văn bản, tối đa 10000 ký tự | 3 mục bàn giao mặc định | — |
| 5 | Các mục trên là bắt buộc (có thể sửa tên trước khi lưu) | CheckBox | Mặc định bật; áp dụng cho các mục nhập tại lần tạo này. | Đúng / Sai (tích / bỏ tích) | Đã tích | — |
| 6 | Cần Manager xác nhận | CheckBox | Mặc định tắt. | Đúng / Sai (tích / bỏ tích) | Chưa tích | — |
| 7 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 8 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 9 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 10 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 11 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Tách các dòng checklist, gửi POST offboarding và tải danh sách. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có nhân viên chưa RESIGNED.

Ghi chú: Form tạo hồ sơ chưa lập tức chuyển nhân viên thành RESIGNED; cần đủ điều kiện và xác nhận hoàn tất sau đó.

### 2.17. Cập nhật ngày nghỉ

Cách mở: Nghỉ việc / Bàn giao → chọn hồ sơ → Sửa ngày nghỉ

![Hình HR-26. Cập nhật ngày nghỉ](hr-winforms-images/HR_26_sua_ngay_nghi.png)

*Hình HR-26. Cập nhật ngày nghỉ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ngày làm việc cuối * | DateTimePicker | Nhập/chọn thông tin tương ứng; dữ liệu được kiểm tra khi lưu. | Ngày hợp lệ từ 01/01/1900 | Theo hồ sơ / bản ghi đang mở | — |
| 2 | Ghi chú | TextBox | Điền sẵn ghi chú hiện tại. | Văn bản, tối đa 1000 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 5 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 7 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT offboarding/{id} kèm ExpectedVersion. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Hồ sơ có Status=IN_PROGRESS.

### 2.18. Cập nhật hạng mục bàn giao

Cách mở: Nghỉ việc / Bàn giao → chọn hồ sơ → chọn hạng mục → Cập nhật bàn giao

![Hình HR-27. Cập nhật hạng mục bàn giao](hr-winforms-images/HR_27_cap_nhat_ban_giao.png)

*Hình HR-27. Cập nhật hạng mục bàn giao*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Đã hoàn thành hạng mục | CheckBox | Điền sẵn trạng thái hiện có. | Đúng / Sai (tích / bỏ tích) | Theo hồ sơ / bản ghi đang mở | — |
| 2 | Ghi chú bàn giao | TextBox | Tối đa 1000 ký tự; không sửa tên hạng mục ở form này. | Văn bản, tối đa 1000 ký tự | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 5 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 7 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PUT offboarding/{id}/checklist/{itemId}, gồm IsCompleted, CompletionNote, ExpectedVersion. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Hồ sơ IN_PROGRESS và đã chọn hạng mục.

Ghi chú: Tiêu đề cửa sổ là tên hạng mục đang chọn, không cố định là Cập nhật bàn giao.

### 2.19. Đối chiếu đề xuất cập nhật hồ sơ

Cách mở: Duyệt cập nhật hồ sơ → chọn yêu cầu → Xem đề xuất

![Hình HR-28. Đối chiếu đề xuất cập nhật hồ sơ](hr-winforms-images/HR_28_xem_de_xuat.png)

*Hình HR-28. Đối chiếu đề xuất cập nhật hồ sơ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Hiện tại → Đề xuất | TextBox | So sánh họ tên, ngày sinh, giới tính, email, điện thoại, CCCD, địa chỉ. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 2 | Minh chứng | TextBox | Danh sách tên tệp; không tự mở tệp khi nhấp dòng văn bản. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 3 | Đối chiếu hồ sơ | TextBox | Phiên bản gốc/yêu cầu hoặc cảnh báo hồ sơ đã đổi. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 4 | Lịch sử yêu cầu | TextBox | Thời gian, trạng thái trước/sau, ActorId và ghi chú. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 5 | Đóng | Button | Nút Lưu bị ẩn bởi ReadOnlyView(). | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 7 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 8 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Cuộn nội dung / chọn văn bản | AutoScroll / TextBox chỉ đọc | Đọc phần dưới và sao chép; không chỉnh đề xuất ở đây. |
| 2 | Nhấp Đóng hoặc Esc | Đóng form | Lưu phiên bản đã xem vào bộ nhớ của trang; đánh dấu stale nếu hồ sơ gốc đã khác. Không ghi quyết định duyệt. |

Điều kiện thực hiện: Có yêu cầu và nhân viên liên quan.

Ghi chú: Là form chỉ đọc, không có nút chấp thuận ngay trong cửa sổ này.

### 2.20. Chấp thuận cập nhật hồ sơ

Cách mở: Duyệt cập nhật hồ sơ → chọn yêu cầu → Xem đề xuất → Đóng → Chấp thuận

![Hình HR-29. Chấp thuận cập nhật hồ sơ](hr-winforms-images/HR_29_chap_thuan.png)

*Hình HR-29. Chấp thuận cập nhật hồ sơ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Người xử lý | ComboBox | Nhân viên ACTIVE khác nhân viên gửi yêu cầu. | Nhân viên ACTIVE khác người gửi | Người xử lý hợp lệ đầu tiên | — |
| 2 | Lý do / Ghi chú | TextBox | Không bắt buộc khi chấp thuận. | Văn bản, tối đa 1000 ký tự | Rỗng | Ghi chú không bắt buộc. |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 5 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 7 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST update-requests/{id}/review, Decision=APPROVE, ProcessorId và ExpectedVersion của yêu cầu đã xem hoặc dòng hiện tại. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Yêu cầu PENDING; có người xử lý phù hợp. Phải xem đề xuất và hồ sơ gốc không stale.

Ghi chú: Không tự xem việc chọn một nhân viên từ danh sách là xác thực tài khoản HR; đây là thông tin người xử lý mà UI gửi API.

### 2.21. Từ chối yêu cầu

Cách mở: Duyệt cập nhật hồ sơ → chọn yêu cầu → Từ chối

![Hình HR-30. Từ chối yêu cầu](hr-winforms-images/HR_30_tu_choi.png)

*Hình HR-30. Từ chối yêu cầu*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Người xử lý | ComboBox | Nhân viên ACTIVE khác nhân viên gửi yêu cầu. | Nhân viên ACTIVE khác người gửi | Người xử lý hợp lệ đầu tiên | — |
| 2 | Lý do / Ghi chú | TextBox | Bắt buộc khi từ chối/yêu cầu bổ sung; tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Rỗng | Bắt buộc nhập lý do. |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 5 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 7 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST update-requests/{id}/review, Decision=REJECT, ProcessorId và ExpectedVersion của yêu cầu đã xem hoặc dòng hiện tại. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Yêu cầu PENDING; có người xử lý phù hợp.

Ghi chú: Không tự xem việc chọn một nhân viên từ danh sách là xác thực tài khoản HR; đây là thông tin người xử lý mà UI gửi API.

### 2.22. Yêu cầu bổ sung

Cách mở: Duyệt cập nhật hồ sơ → chọn yêu cầu → Yêu cầu bổ sung

![Hình HR-31. Yêu cầu bổ sung](hr-winforms-images/HR_31_yeu_cau_bo_sung.png)

*Hình HR-31. Yêu cầu bổ sung*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Người xử lý | ComboBox | Nhân viên ACTIVE khác nhân viên gửi yêu cầu. | Nhân viên ACTIVE khác người gửi | Người xử lý hợp lệ đầu tiên | — |
| 2 | Lý do / Ghi chú | TextBox | Bắt buộc khi từ chối/yêu cầu bổ sung; tối đa 1000 ký tự. | Văn bản, tối đa 1000 ký tự | Rỗng | Bắt buộc nhập lý do. |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 5 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 7 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi POST update-requests/{id}/review, Decision=REQUEST_MORE_INFO, ProcessorId và ExpectedVersion của yêu cầu đã xem hoặc dòng hiện tại. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Yêu cầu PENDING; có người xử lý phù hợp.

Ghi chú: Không tự xem việc chọn một nhân viên từ danh sách là xác thực tài khoản HR; đây là thông tin người xử lý mà UI gửi API.

### 2.23. Chọn minh chứng

Cách mở: Duyệt cập nhật hồ sơ → chọn yêu cầu → Tải minh chứng

![Hình HR-32. Chọn minh chứng](hr-winforms-images/HR_32_chon_minh_chung.png)

*Hình HR-32. Chọn minh chứng*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Tệp | ComboBox | Chọn một tệp đính kèm trong yêu cầu; Lưu và Hủy là nút dùng chung. | Tệp đính kèm của yêu cầu | Tệp đầu tiên | — |
| 2 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 3 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 4 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 5 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 6 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn tệp | Lựa chọn ComboBox | Đổi minh chứng cần tải; chưa tải về ổ đĩa. |
| 2 | Nhấp Lưu | btnSave.Click | Mở SaveFileDialog; chọn vị trí mới tải bytes và ghi tệp. |
| 3 | Hủy hộp lưu vị trí | SaveFileDialog trả Cancel | Hiển thị Chưa chọn vị trí lưu tệp trong form chọn minh chứng, form vẫn mở. |
| 4 | Nhấp Hủy / Esc ở form chọn tệp | DialogResult.Cancel | Đóng form; trang báo đã hủy tải minh chứng. |

Điều kiện thực hiện: Yêu cầu có ít nhất một attachment.

Ghi chú: Không có form xem PDF/ảnh riêng trong Controls/HR; WinForms này tải tệp ra vị trí người dùng chọn.

### 2.24. Cập nhật trạng thái cảnh báo

Cách mở: Cảnh báo hợp đồng → chọn dòng → Cập nhật trạng thái

![Hình HR-33. Cập nhật trạng thái cảnh báo](hr-winforms-images/HR_33_trang_thai_canh_bao.png)

*Hình HR-33. Cập nhật trạng thái cảnh báo*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Trạng thái | ComboBox | NEW, VIEWED, PROCESSING; mặc định chọn trạng thái hiện tại. | NEW; VIEWED; PROCESSING | Trạng thái cảnh báo hiện tại | — |
| 2 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 3 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 4 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 5 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 6 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Trạng thái cảnh báo hiện tại | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhập/chọn giá trị | TextBox / ComboBox / DateTimePicker / NumericUpDown / CheckBox | Chỉ thay đổi dữ liệu trên form, chưa ghi database. |
| 2 | Nhấp Lưu | btnSave.Click → btnSave_Click | Các trường dấu * không được để trống; lỗi được hiển thị ngay trong form. Gửi PATCH contract-alerts/{id}, gồm Status và ExpectedVersion. |
| 3 | Nhấp Hủy hoặc nhấn Esc | DialogResult.Cancel / CancelButton | Đóng form mà không gửi yêu cầu lưu khi chưa trong quá trình lưu. |
| 4 | Lưu đang chạy / xảy ra lỗi | Trạng thái _saving | Khóa vùng nhập, Lưu, Hủy và chặn đóng khi đang lưu; lỗi giữ form mở để sửa. Thành công đóng form và trang gọi tải lại dữ liệu. |

Điều kiện thực hiện: Có một cảnh báo được chọn.

## 3. Các hộp thoại xác nhận và lưu tệp

### 3.1. Xác nhận khóa hồ sơ

Cách mở: Nhân viên / Tiếp nhận → chọn ACTIVE → Khóa hồ sơ

![Hình HR-34. Xác nhận khóa hồ sơ](hr-winforms-images/HR_34_xac_nhan_khoa.png)

*Hình HR-34. Xác nhận khóa hồ sơ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Thông tin đối tượng | Nội dung | Kiểm tra đúng nhân viên/phòng ban/chức vụ trước khi xác nhận. | — | — | — |
| 2 | Có (Yes) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |
| 3 | Không (No) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Yes | Confirm trả true | POST employees/{id}/lock rồi tải lại. |
| 2 | Nhấp No / đóng hộp thoại | Confirm trả false | Không gọi lệnh khóa; trang báo đã hủy. |

Điều kiện thực hiện: Nhân viên ACTIVE.

Ghi chú: Khóa hồ sơ khác quy trình nghỉ việc; không dùng thay cho bàn giao.

### 3.2. Xác nhận xóa nhân viên

Cách mở: Nhân viên / Tiếp nhận → chọn dòng → Xóa nhân viên

![Hình HR-35. Xác nhận xóa nhân viên](hr-winforms-images/HR_35_xac_nhan_xoa.png)

*Hình HR-35. Xác nhận xóa nhân viên*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Thông tin đối tượng | Nội dung | Kiểm tra đúng nhân viên/phòng ban/chức vụ trước khi xác nhận. | — | — | — |
| 2 | Có (Yes) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |
| 3 | Không (No) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |
| 4 | Cảnh báo xóa vĩnh viễn | Biểu tượng / nội dung | Nêu rõ không thể hoàn tác và chỉ xóa hồ sơ chưa có dữ liệu liên quan. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Yes | DialogResult.Yes | DELETE employees/{id}, thành công tải lại và báo đã xóa. |
| 2 | Nhấp No / đóng hộp thoại | Không phải Yes | Hủy; không gửi DELETE. |

Điều kiện thực hiện: Có nhân viên được chọn.

Ghi chú: Mặc định là Button2 (No); API kiểm tra điều kiện xóa. Khi chỉ chụp hình xác nhận, chọn No để đóng.

### 3.3. Chọn vị trí xuất Excel

Cách mở: Nhân viên / Tiếp nhận → áp dụng từ khóa → Xuất Excel

![Hình HR-36. Chọn vị trí xuất Excel](hr-winforms-images/HR_36_luu_excel.png)

*Hình HR-36. Chọn vị trí xuất Excel*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Tên file | Ô tên tệp | Cho phép đổi tên trước khi lưu. | Tên tệp hợp lệ | DanhSachNhanVien_<ngày_giờ>.xlsx | Không ghi tệp trong lần chụp minh họa. |
| 2 | Thư mục và điều hướng vị trí lưu | Danh sách thư mục | Chọn thư mục đích. | Thư mục hợp lệ | — | — |
| 3 | Lưu (Save) | Button | Nhãn tùy ngôn ngữ Windows. | — | — | — |
| 4 | Hủy (Cancel) | Button | Nhãn tùy ngôn ngữ Windows. | — | — | — |
| 5 | Excel Workbook (*.xlsx) | Bộ lọc | Tự thêm phần mở rộng .xlsx; hỏi trước khi ghi đè. | *.xlsx | *.xlsx | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Save | SaveFileDialog trả OK | GET employees/export?keyword=...; tải toàn bộ kết quả khớp, không chỉ trang đang xem; ghi file Excel. |
| 2 | Nhấp Cancel | SaveFileDialog trả Cancel | Không tải file; trang báo đã hủy xuất Excel. |

Điều kiện thực hiện: Từ khóa trong ô nhập trùng bộ lọc đã áp dụng.

Ghi chú: Hộp hỏi ghi đè chỉ xuất hiện nếu chọn tên file đã tồn tại; có thể chụp thêm, không phải form nghiệp vụ riêng.

### 3.4. Xác nhận hoàn tất nghỉ việc

Cách mở: Nghỉ việc / Bàn giao → hồ sơ đủ điều kiện → Xác nhận nghỉ việc

![Hình HR-37. Xác nhận hoàn tất nghỉ việc](hr-winforms-images/HR_37_xac_nhan_nghi_viec.png)

*Hình HR-37. Xác nhận hoàn tất nghỉ việc*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Thông tin đối tượng | Nội dung | Kiểm tra đúng nhân viên/phòng ban/chức vụ trước khi xác nhận. | — | — | — |
| 2 | Có (Yes) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |
| 3 | Không (No) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Yes | Confirm trả true | POST offboarding/{id}/complete với ExpectedVersion rồi tải lại. |
| 2 | Nhấp No / đóng hộp thoại | Confirm trả false | Không hoàn tất nghỉ việc. |

Điều kiện thực hiện: Hồ sơ IN_PROGRESS, đã đến ngày làm cuối theo UTC, đủ hạng mục bắt buộc; có xác nhận Manager nếu yêu cầu.

Ghi chú: Khi chỉ cần ảnh hộp xác nhận, dừng trước Yes. Không tạo dữ liệu nghỉ việc thật chỉ để chụp.

### 3.5. Xác nhận ngừng hoạt động phòng ban

Cách mở: Organization → tab Phòng ban → chọn dòng → Ngừng hoạt động

![Hình HR-38. Xác nhận ngừng hoạt động phòng ban](hr-winforms-images/HR_38_xac_nhan_ngung_phong_ban.png)

*Hình HR-38. Xác nhận ngừng hoạt động phòng ban*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Thông tin đối tượng | Nội dung | Kiểm tra đúng nhân viên/phòng ban/chức vụ trước khi xác nhận. | — | — | — |
| 2 | Có (Yes) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |
| 3 | Không (No) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Yes | Confirm trả true | POST departments/{id}/deactivate, sau đó tải lại. |
| 2 | Nhấp No / đóng hộp thoại | Confirm trả false | Không gửi lệnh thay đổi trạng thái. |

Điều kiện thực hiện: Có dòng được chọn đúng tab.

Ghi chú: Đây là ngừng hoạt động, không phải xóa cứng đối tượng; ràng buộc còn được API kiểm tra.

### 3.6. Xác nhận ngừng hoạt động chức vụ

Cách mở: Organization → tab Chức vụ → chọn dòng → Ngừng hoạt động

![Hình HR-39. Xác nhận ngừng hoạt động chức vụ](hr-winforms-images/HR_39_xac_nhan_ngung_chuc_vu.png)

*Hình HR-39. Xác nhận ngừng hoạt động chức vụ*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Thông tin đối tượng | Nội dung | Kiểm tra đúng nhân viên/phòng ban/chức vụ trước khi xác nhận. | — | — | — |
| 2 | Có (Yes) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |
| 3 | Không (No) | Button | Nút hệ thống có thể hiển thị theo ngôn ngữ Windows. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Yes | Confirm trả true | POST positions/{id}/deactivate, sau đó tải lại. |
| 2 | Nhấp No / đóng hộp thoại | Confirm trả false | Không gửi lệnh thay đổi trạng thái. |

Điều kiện thực hiện: Có dòng được chọn đúng tab.

Ghi chú: Đây là ngừng hoạt động, không phải xóa cứng đối tượng; ràng buộc còn được API kiểm tra.

### 3.7. Chọn vị trí lưu minh chứng

Cách mở: Duyệt cập nhật hồ sơ → Tải minh chứng → chọn tệp → Lưu

![Hình HR-40. Chọn vị trí lưu minh chứng](hr-winforms-images/HR_40_luu_minh_chung.png)

*Hình HR-40. Chọn vị trí lưu minh chứng*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Tên file | Ô tên tệp | Cho phép đổi tên trước khi lưu. | Tên tệp hợp lệ | Tên minh chứng gốc | Không ghi tệp trong lần chụp minh họa. |
| 2 | Thư mục và điều hướng vị trí lưu | Danh sách thư mục | Chọn thư mục đích. | Thư mục hợp lệ | — | — |
| 3 | Lưu (Save) | Button | Nhãn tùy ngôn ngữ Windows. | — | — | — |
| 4 | Hủy (Cancel) | Button | Nhãn tùy ngôn ngữ Windows. | — | — | — |
| 5 | Tất cả tệp\|*.* | Bộ lọc | Tên gợi ý lấy từ OriginalFileName đã qua Path.GetFileName. | Mọi loại tệp | Tất cả tệp | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Save | SaveFileDialog trả OK | GET update-requests/{id}/attachments/{attachmentId}; ghi bytes vào file đã chọn. |
| 2 | Nhấp Cancel | SaveFileDialog trả Cancel | Không tải tệp; trở về form chọn tệp với thông báo chưa chọn vị trí lưu. |

Điều kiện thực hiện: Có tệp minh chứng trong yêu cầu được chọn.

## 4. Các tình huống minh họa

### 4.1. Thông báo thiếu trường bắt buộc

Cách mở: Mở Thêm / Tiếp nhận hoặc Thêm phòng ban → để trống trường * → Lưu

![Hình HR-41. Thông báo thiếu trường bắt buộc](hr-winforms-images/HR_41_loi_bat_buoc.png)

*Hình HR-41. Thông báo thiếu trường bắt buộc*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Vui lòng nhập đầy đủ các trường bắt buộc (*) | Label | Nằm trong form, không phải MessageBox mới. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 2 | Con trỏ nhập | TextBox | Focus chuyển tới trường trống đầu tiên được kiểm tra. | Văn bản | Rỗng | — |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Lưu | Button | Kiểm tra dữ liệu rồi gửi yêu cầu lưu của nghiệp vụ đang mở. | — | — | Bị khóa trong khi đang lưu. |
| 5 | Hủy | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 6 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | — | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Lưu khi còn trống | btnSave.Click | Dừng trước khi gọi callback lưu/API; form vẫn mở. |
| 2 | Nhập đủ rồi Lưu | btnSave.Click | Tiếp tục kiểm tra và lưu theo form nghiệp vụ. |

Ghi chú: Ảnh tình huống lỗi, không phải lớp Form riêng.

### 4.2. Danh sách nhân viên không có kết quả

Cách mở: Nhân viên / Tiếp nhận → nhập từ khóa không khớp → Tìm kiếm

![Hình HR-42. Danh sách nhân viên không có kết quả](hr-winforms-images/HR_42_tim_khong_thay.png)

*Hình HR-42. Danh sách nhân viên không có kết quả*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | KHONG_CO_KET_QUA_2026 | TextBox | Giữ từ khóa; tổng 0; hiển thị Không tìm thấy nhân viên phù hợp. | Văn bản, tối đa 32767 ký tự | Rỗng | — |
| 2 | Bộ lọc và bảng trống | DataGridView | Giữ từ khóa; tổng 0; hiển thị Không tìm thấy nhân viên phù hợp. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 3 | Thông tin phân trang | Label | Giữ từ khóa; tổng 0; hiển thị Không tìm thấy nhân viên phù hợp. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Thông báo trạng thái | Label | Giữ từ khóa; tổng 0; hiển thị Không tìm thấy nhân viên phù hợp. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 5 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 6 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 7 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 8 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Làm mới | Click | Xóa lọc, quay trang 1 và tải lại. |
| 2 | Đổi từ khóa rồi Enter / Tìm kiếm | KeyDown / Click | Tìm lại theo từ khóa mới. |
| 3 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 4 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

### 4.3. Thông báo không kết nối được HR API

Cách mở: Mở một trang HR trong môi trường thử nghiệm khi API chưa chạy

![Hình HR-43. Thông báo không kết nối được HR API](hr-winforms-images/HR_43_loi_ket_noi.png)

*Hình HR-43. Thông báo không kết nối được HR API*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Không kết nối được HR API... | Label | Thông báo trên trang; không phải MessageBox dùng chung. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 2 | Các nút sau xử lý | UserControl | Được bật lại sau khi kết thúc tác vụ/lỗi. | — | — | — |
| 3 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 4 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 5 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 6 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Khởi động lại API rồi nhấp Làm mới | Click | Thử tải lại theo trang hiện tại. |
| 2 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 3 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Ghi chú: Chỉ dùng môi trường demo; không dừng một dịch vụ dùng chung chỉ để tạo ảnh lỗi.

### 4.4. Kết quả Quét ngay cảnh báo

Cách mở: Cảnh báo hợp đồng → Quét ngay

![Hình HR-44. Kết quả Quét ngay cảnh báo](hr-winforms-images/HR_44_ket_qua_quet.png)

*Hình HR-44. Kết quả Quét ngay cảnh báo*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Kết quả quét | Label | Ngày quét, kiểm tra, tạo mới, bỏ qua, lỗi. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 2 | Tất cả trạng thái | ComboBox | Được đặt lại sau quét. | Tất cả trạng thái; NEW; VIEWED; PROCESSING | Tất cả trạng thái | — |
| 3 | Thông tin phân trang | Label | Được đặt lại sau quét. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 5 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 6 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 7 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Quét ngay | Click | Thực hiện quét và tải lại. |
| 2 | Nhấp Làm mới | Click | Chỉ tải lại; không thay thế lệnh quét. |
| 3 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 4 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Ghi chú: Lệnh quét có thể tạo dữ liệu cảnh báo; ảnh kết quả cần thực hiện trên dữ liệu demo.

### 4.5. Hồ sơ nghỉ việc cần Manager xác nhận

Cách mở: Tạo hồ sơ có Cần Manager xác nhận → mở hồ sơ đó

![Hình HR-45. Hồ sơ nghỉ việc cần Manager xác nhận](hr-winforms-images/HR_45_cho_manager.png)

*Hình HR-45. Hồ sơ nghỉ việc cần Manager xác nhận*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Gửi Manager | Button | Chỉ bật trong điều kiện đã nêu ở HR-02. | — | — | Chỉ bật khi đủ điều kiện gửi Manager. |
| 2 | Trạng thái hồ sơ / thông tin Manager | Label | Có thể hiện trạng thái chờ và ý kiến xác nhận. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 3 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 4 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 5 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |
| 6 | Các tab HR | TabControl | Chọn Nhân viên / Tiếp nhận; Nghỉ việc / Bàn giao; Duyệt cập nhật hồ sơ; Cảnh báo hợp đồng; Thống kê HR. | Các tab có trên giao diện | Nhân viên / Tiếp nhận | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Nhấp Gửi Manager | Click | Gửi yêu cầu và tải lại. |
| 2 | Nhấp Xác nhận nghỉ việc khi chưa được duyệt | Click → CompleteAsync | Hiển thị lỗi điều kiện; không mở hộp xác nhận và không hoàn tất. |
| 3 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |
| 4 | Nhấp một tab HR | TabControl mặc định; OnLoad khi mở lần đầu | Đổi chức năng đang hiển thị; lần đầu mở control sẽ tải dữ liệu, các lần quay lại dùng Làm mới nếu cần. |

Ghi chú: Không có màn hình Manager phê duyệt riêng trong các control HR WinForms hiện tại; không tự bổ sung ảnh màn hình không tồn tại.

### 4.6. Đề xuất có hồ sơ gốc đã thay đổi

Cách mở: Mở Xem đề xuất của yêu cầu có BaseEmployeeVersion khác Employee.Version

![Hình HR-46. Đề xuất có hồ sơ gốc đã thay đổi](hr-winforms-images/HR_46_ho_so_goc_da_doi.png)

*Hình HR-46. Đề xuất có hồ sơ gốc đã thay đổi*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Đối chiếu hồ sơ | TextBox | Cảnh báo hồ sơ gốc đã đổi và hướng dẫn yêu cầu bổ sung. | Văn bản chỉ đọc | Theo hồ sơ / bản ghi đang mở | Chỉ xem / sao chép; không sửa tại đây. |
| 2 | Thông báo sau khi đóng form | Label trang | Hồ sơ đã đổi. Hãy yêu cầu bổ sung trước khi chấp thuận. | — | Theo hồ sơ / bản ghi đang mở | — |
| 3 | Tiêu đề form | Label | Cho biết nghiệp vụ và đối tượng đang mở. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Đóng | Button | Đóng form; khi là Hủy thì không lưu thay đổi. | — | — | Esc để đóng; Enter chỉ đóng ở form chi tiết. |
| 5 | Thông báo trong form | Label | Hiển thị lỗi nhập liệu, lỗi API hoặc trạng thái đang lưu. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | Nằm trong form, không phải hộp thoại mới. |
| 6 | Vùng nhập liệu có thể cuộn | Panel | Chứa các trường; cho phép cuộn nếu nội dung vượt chiều cao cửa sổ. | — | Theo hồ sơ / bản ghi đang mở | Có thanh cuộn khi cần. |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Đóng đối chiếu rồi nhấp Chấp thuận | Click | Bị chặn vì stale; không mở form chấp thuận. |
| 2 | Nhấp Yêu cầu bổ sung | Click | Mở HR-31, yêu cầu lý do. |

Ghi chú: Là biến thể nội dung của HR-28; không sửa version thủ công trong database thật để tạo ảnh.

### 4.7. Bộ lọc hợp đồng sắp hết hạn

Cách mở: Contracts and Work → chọn nhân viên → Lọc hợp đồng: Sắp hết hạn (0–30 ngày)

![Hình HR-47. Bộ lọc hợp đồng sắp hết hạn](hr-winforms-images/HR_47_loc_hop_dong_sap_het_han.png)

*Hình HR-47. Bộ lọc hợp đồng sắp hết hạn*

**• Danh sách các thành phần của giao diện**

| STT | Tên | Kiểu | Ý nghĩa | Miền giá trị | Giá trị mặc định | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Sắp hết hạn (0–30 ngày) | ComboBox | Chỉ giữ hợp đồng khớp điều kiện theo ngày. | Tất cả; Đang hiệu lực (gồm sắp hết hạn); Sắp hết hạn (0–30 ngày); Đã hết hạn; Chưa bắt đầu; Đã chấm dứt; Đã hủy | Tất cả | — |
| 2 | Bộ lọc và kết quả | DataGridView | Chỉ giữ hợp đồng khớp điều kiện theo ngày. | Các bản ghi từ API; chỉ đọc | Theo nội dung / dữ liệu tải | Chỉ xem / sao chép; không sửa tại đây. |
| 3 | Tổng quan hợp đồng | Label | Tổng quan vẫn dùng toàn bộ hợp đồng; số hiển thị cho biết tập lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 4 | Số hợp đồng hiển thị | Label | Tổng quan vẫn dùng toàn bộ hợp đồng; số hiển thị cho biết tập lọc. | Thông tin hiển thị | Theo nội dung / dữ liệu tải | — |
| 5 | Employee | Button | Mở không gian nhân sự với 5 tab nghiệp vụ. | — | — | — |
| 6 | Contracts and Work | Button | Mở quản lý hợp đồng và lịch sử công tác. | — | — | — |
| 7 | Organization | Button | Mở danh mục phòng ban và chức vụ. | — | — | — |

**• Danh sách các biến cố**

| STT | Thao tác / biến cố | Sự kiện xử lý | Kết quả tương tác |
| --- | --- | --- | --- |
| 1 | Chọn bộ lọc | SelectionChangeCommitted | Lọc dữ liệu đã tải, không tải riêng API. |
| 2 | Chọn Tất cả | SelectionChangeCommitted | Khôi phục bảng toàn bộ hợp đồng đã tải. |
| 3 | Nhấp Employee / Contracts and Work / Organization | Button.Click trên menu HR | Điều hướng tới trang HR tương ứng; đóng control cũ và tải dữ liệu cho control mới. |

Điều kiện thực hiện: Có hợp đồng đủ điều kiện thời hạn.

Ghi chú: Ngày đối chiếu theo UTC; tình trạng theo ngày khác trạng thái quản lý.

## 5. Gợi ý trình bày và đối chiếu mã nguồn

Trình tự demo bằng ảnh: tổ chức (HR-08/09 và HR-21…24) → tiếp nhận (HR-10/11) → hồ sơ/lương (HR-12…16) → hợp đồng/công tác (HR-06/07 và HR-17…20) → cảnh báo (HR-04/33/44) → xét duyệt (HR-03 và HR-28…32) → nghỉ việc (HR-02 và HR-25…27/37/45) → thống kê (HR-05).

Điểm cần nói đúng khi trình bày: chọn một dòng chỉ chọn đối tượng; nhấp đúp bảng nhân viên mới mở chi tiết. Bảng bàn giao chỉ đọc, sửa bằng nút Cập nhật bàn giao. Làm mới cảnh báo chỉ tải danh sách, Quét ngay yêu cầu backend quét. Gửi Manager không phải màn hình Manager phê duyệt. Các điều kiện trạng thái và version vẫn do backend kiểm tra khi lưu trong hệ thống thật.

| Ảnh | Mã nguồn chính |
| --- | --- |
| HR-01, 10…16, 34…36, 41…43 | FE/Admin.WinForms/Controls/HR/EmployeeManagementControl.cs; Forms/HR/HrEditorForm.cs; Forms/HR/EmployeeDetailsForm.cs; Controls/HR/HrPageControl.cs |
| HR-02, 25…27, 37, 45 | FE/Admin.WinForms/Controls/HR/OffboardingControl.cs |
| HR-03, 28…32, 40, 46 | FE/Admin.WinForms/Controls/HR/ProfileReviewControl.cs |
| HR-04, 33, 44 | FE/Admin.WinForms/Controls/HR/ContractAlertsControl.cs |
| HR-05 | FE/Admin.WinForms/Controls/HR/HrStatisticsControl.cs |
| HR-06/07, 17…20, 47 | FE/Admin.WinForms/Controls/HR/ContractWorkControl.cs |
| HR-08/09, 21…24, 38/39 | FE/Admin.WinForms/Controls/HR/OrganizationManagementControl.cs |
| Khung cửa sổ và 5 tab Employee | FE/Admin.WinForms/MainForm.cs; Controls/HR/HrWorkspaceControl.Designer.cs |

Bố cục, tên và loại control được đối chiếu với các file .Designer.cs; nghiệp vụ tương tác được đối chiếu với file .cs cùng tên. Màu sắc của hộp lưu tệp và nhãn nút hệ thống có thể thay đổi theo giao diện/ngôn ngữ Windows.

