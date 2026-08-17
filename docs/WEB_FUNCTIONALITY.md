# SMART WAREHOUSE - TÀI LIỆU PHÂN TÍCH CHỨC NĂNG WEB & USER FLOW

---

## 1. MỤC TIÊU VÀ PHẠM VI DỰ ÁN (OBJECTIVES & SCOPE)

### 1.1 Bối cảnh & Mục tiêu
- **Bối cảnh**: Mô phỏng một trung tâm logistics cần tự động quản lý hàng hóa, theo dõi vị trí kiện hàng (Location/Rack/Slot) và kiểm soát toàn bộ quá trình Nhập - Xuất kho theo thời gian thực.
- **Mục tiêu**: Xây dựng ứng dụng Web Demo trực quan, phản ánh chính xác các luồng nghiệp vụ kho thông minh cho đề tài đồ án tốt nghiệp / báo cáo.

### 1.2 Phạm vi chức năng (In-Scope)
Hệ thống tập trung hoàn toàn vào **6 Module cốt lõi**:
1. **Dashboard (Màn hình tổng quan kho)**
2. **Quản lý hàng hóa (Inventory / Package Management)**
3. **Nhập kho (Inbound Management)**
4. **Xuất kho (Outbound Management)**
5. **Theo dõi vị trí kho (Warehouse Location Tracking)**
6. **Lịch sử hoạt động (Activity History / Audit Log)**

### 1.3 Phạm vi loại trừ (Out-of-Scope)
Tuyệt đối **KHÔNG** phát triển các tính năng ERP / doanh nghiệp ngoài phạm vi quản lý kho:
- ❌ Không có module Bán hàng (Sales / POS)
- ❌ Không có module Thanh toán / Kế toán (Payment / Invoicing / Accounting)
- ❌ Không có module Khách hàng / CRM (Customer Relationship)
- ❌ Không có module Nhân sự / Tiền lương (HR / Payroll)
- ❌ Không có module Marketing / Khuyến mãi
- ❌ Không có Thương mại điện tử (E-commerce storefront)
- ❌ Không quản lý Vận chuyển bên ngoài (External Logistics / Fleet tracking)

---

## 2. DANH SÁCH GIẢ ĐỊNH (ASSUMPTIONS)

Để đảm bảo tính trọn vẹn và liền mạch của ứng dụng demo mà không vi phạm quy định phạm vi:
1. **ASSUMPTION 01 - API Backend / Mock Layer**: Hệ thống frontend sẽ giao tiếp với FastAPI Backend (kèm cơ sở dữ liệu SQLite) hoặc lớp Mock API Client sẵn sàng fallback khi offline để đảm bảo trải nghiệm tức thì.
2. **ASSUMPTION 02 - Mô phỏng Real-time**: Vì là Web Demo, hệ thống không bắt buộc dùng WebSocket phức tạp. Frontend sẽ tự động re-fetch dữ liệu / cập nhật state ngay sau mỗi hành động (Nhập kho, Xuất kho, Di chuyển, Cập nhật), phản ánh trạng thái mới nhất lên Dashboard và Location Map.
3. **ASSUMPTION 03 - Đơn vị đo lường và Thể tích**: Mọi kiện hàng sử dụng các đơn vị chuẩn (Kiện, Thùng, Pallet, Hộp, kg) và được gán dung lượng chiếm chỗ tương ứng trên Slot vị trí.
4. **ASSUMPTION 04 - Mã định danh duy nhất**: Mỗi Kiện hàng (`package_code`), Vị trí (`location_code`), Phiếu nhập (`inbound_code`), Phiếu xuất (`outbound_code`) có cấu trúc mã chuẩn định sẵn (VD: `PKG-1001`, `LOC-A01-01`, `INB-2026-001`, `OUT-2026-001`).

---

## 3. CÁC MODULE VÀ ROUTING MÀN HÌNH (MODULES & ROUTES)

Cấu trúc Frontend Router (`react-router-dom`):

| Path | Screen Name | Mô tả ngắn |
|---|---|---|
| `/` | **Dashboard** | Tổng quan KPI, Dung tích kho, Hoạt động gần đây, Cảnh báo kho |
| `/packages` | **Quản lý hàng hóa** | Danh sách kiện hàng, Tìm kiếm, Lọc, Thao tác Thêm/Sửa/Xóa |
| `/packages/:id` | **Chi tiết kiện hàng** | Xem thông tin chi tiết kiện và lịch sử di chuyển vị trí |
| `/inbound` | **Nhập kho** | Lập phiếu nhập kho, Chọn vị trí, Duyệt trạng thái PENDING → CONFIRMED |
| `/outbound` | **Xuất kho** | Lập phiếu xuất kho, Picking, Duyệt trạng thái PENDING → PICKING → SHIPPED |
| `/locations` | **Theo dõi vị trí** | Sơ đồ Zone -> Rack -> Slot, Trạng thái lấp đầy (AVAILABLE/PARTIAL/FULL) |
| `/activities` | **Lịch sử hoạt động** | Nhật ký dòng thời gian hoạt động INBOUND, OUTBOUND, MOVE, UPDATE, DELETE |

---

## 4. CHI TIẾT USER FLOWS VÀ TÍNH NĂNG THEO MODULE

### 4.1 Module Dashboard (`/`)
- **Mục tiêu**: Cung cấp bức tranh toàn cảnh về kho ngay khi mở ứng dụng.
- **Thành phần hiển thị**:
  1. **KPI Cards**:
     - Tổng số kiện hàng (`total_packages`)
     - Số kiện đang trong kho (`packages_in_stock`)
     - Số kiện nhập hôm nay (`inbound_today`)
     - Số kiện xuất hôm nay (`outbound_today`)
  2. **Warehouse Capacity (Sức chứa kho)**:
     - Tổng sức chứa (VD: `5000` vị trí)
     - Đã sử dụng (VD: `2700` vị trí)
     - Còn trống (VD: `2300` vị trí)
     - Phần trăm sử dụng (`54%`) đi kèm thanh Tiến trình Visual Bar.
  3. **Recent Activities (Hoạt động gần nhất)**:
     - Danh sách 5-10 hoạt động mới nhất (Thời gian, Loại hoạt động, Mã kiện, Vị trí, Trạng thái).
  4. **Alerts (Cảnh báo)**:
     - Kho gần đầy (>85%), Vị trí Slot gần đầy, Kiện chưa được gán vị trí, Kiện tồn kho quá hạn / cảnh báo tồn kho thấp.

### 4.2 Module Quản Lý Hàng Hóa (`/packages`, `/packages/:id`)
- **Hiển thị Bảng Data Table**:
  - Cột: Mã kiện, Tên hàng, Loại hàng, Số lượng, Đơn vị, Vị trí hiện tại, Trạng thái (Trong kho / Đang trung chuyển / Đã xuất), Ngày cập nhật.
- **Tìm kiếm & Bộ lọc**:
  - Search Input: Tìm nhanh theo `Mã kiện` hoặc `Tên hàng`.
  - Filter Selects: Lọc theo `Trạng thái`, `Khu vực (Zone)`, `Loại hàng`.
- **Thao tác (Actions)**:
  - **Xem chi tiết** (`/packages/:id` hoặc Detail Modal): Hiển thị chi tiết kiện hàng + Lịch sử vị trí cũ/mới kèm thời gian biến động.
  - **Thêm kiện hàng mới**: Form modal gồm Mã kiện, Tên hàng, Loại hàng, Số lượng, Đơn vị, Vị trí. Validate mã duy nhất, số lượng > 0, vị trí tồn tại và chưa đầy.
  - **Sửa kiện hàng**: Sửa thông tin Tên, Loại, Số lượng, Vị trí, Trạng thái. *Nếu vị trí thay đổi*, tự động cập nhật sức chứa 2 vị trí và tạo Activity `"MOVE"`.
  - **Xóa kiện hàng**: Hiển thị Confirmation Modal (`"Bạn có chắc muốn xóa kiện hàng này?"`). Xác nhận -> gọi DELETE API -> Cập nhật UI & Toast notification.

### 4.3 Module Nhập Kho (`/inbound`)
- **Mục tiêu**: Tiếp nhận hàng hóa vào hệ thống kho.
- **Luồng Nhập kho**:
  1. Người dùng bấm **"Tạo phiếu nhập kho"**.
  2. Nhập thông tin: Mã phiếu nhập, Mã kiện (hoặc chọn kiện có sẵn), Tên hàng, Số lượng, Đơn vị, Vị trí lưu kho (chỉ hiển thị vị trí chưa đầy), Ghi chú.
  3. Trạng thái phiếu nhập khởi tạo: `PENDING`.
  4. Xác nhận phiếu nhập (**CONFIRMED**):
     - **Chỉ khi PENDING → CONFIRMED**: Mới tiến hành tăng số lượng Inventory, cập nhật Occupied Capacity của Location, tự động tạo ghi chép Activity (`INBOUND`), và làm mới dữ liệu Dashboard.

### 4.4 Module Xuất Kho (`/outbound`)
- **Mục tiêu**: Lấy hàng ra khỏi kho theo quy trình kiểm soát số lượng nghiêm ngặt.
- **Luồng Xuất kho**:
  1. Bấm **"Tạo phiếu xuất kho"**.
  2. Chọn kiện hàng & Nhập số lượng xuất.
  3. **Kiểm tra tồn kho (Inventory Validation)**:
     - Nếu Số lượng xuất > Số lượng tồn trong kho → **REJECT ngay lập tức**, hiển thị Error Toast: `"Không đủ số lượng trong kho."`.
  4. Trạng thái phiếu xuất tiến triển: `PENDING` → `PICKING` → `SHIPPED`.
  5. **Chỉ khi chuyển sang `SHIPPED`**: Mới thực hiện giảm Inventory, giải phóng sức chứa Location, tự động ghi chép Activity (`OUTBOUND`), và làm mới Dashboard.

### 4.5 Module Theo Dõi Vị Trí Kho (`/locations`)
- **Cấu trúc quản lý**: `Warehouse` → `Zone` → `Rack` → `Slot` (VD: Kho A → Zone A → Rack A01 → Slot A01-01).
- **Màn hình Location**:
  - Phân loại trực quan: Zone, Rack, Slot, Capacity, Occupied, Available, Status.
  - Trạng thái Status:
    - 🟢 `AVAILABLE` (Trống / Dưới 70%)
    - 🟡 `PARTIAL` (Đã chứa 70% - 99%)
    - 🔴 `FULL` (Đã đầy 100%)
- **Location Detail Modal**:
  - Khi click vào 1 vị trí (Slot/Rack): Hiển thị thông số Sức chứa, Đã sử dụng, Còn trống + Danh sách cụ thể các kiện hàng đang lưu trữ tại ô đó.

### 4.6 Module Lịch Sử Hoạt Động (`/activities`)
- Hiển thị toàn bộ nhật ký sự kiện hệ thống theo thứ tự thời gian giảm dần.
- Các cột: `Thời gian (Time)`, `Loại hoạt động (Activity)`, `Mã kiện (Package)`, `Vị trí (Location)`, `Trạng thái (Status)`.
- Phân loại Activity Types: `INBOUND` (Nhập kho), `OUTBOUND` (Xuất kho), `MOVE` (Di chuyển vị trí), `UPDATE` (Cập nhật), `DELETE` (Xóa).

---

## 5. CÁC QUY TẮC NGHIỆP VỤ CỐT LÕI (BUSINESS RULES)

1. **Quy tắc Tồn kho (Inventory Rule)**: Số lượng tồn kho tuyệt đối **không được phép âm** ($\text{Inventory} \ge 0$).
2. **Quy tắc Xuất kho (Outbound Rule)**: Không được phép tạo hoặc duyệt phiếu xuất với số lượng vượt quá khả năng đáp ứng của kho ($\text{Qty}_{\text{out}} \le \text{Qty}_{\text{stock}}$).
3. **Quy tắc Sức chứa Vị trí (Location Capacity Rule)**: Tổng dung lượng hàng hóa lưu tại ô không được vượt quá Capacity tối đa ($\text{Occupied} \le \text{Capacity}$).
4. **Quy tắc Mã duy nhất (Unique Identifier Rule)**: Mã kiện (`package_code`), Mã vị trí (`location_code`), Mã đơn nhập/xuất phải là duy nhất.
5. **Quy tắc Ghi nhật ký (Audit Log Rule)**: Mọi thao tác làm biến động số lượng hoặc vị trí hàng hóa (Thêm, Sửa vị trí, Xóa, Xác nhận Nhập, Xác nhận Xuất) đều **bắt buộc** phải tạo record `Activity`.
6. **Quy tắc KPI Động (Dynamic Dashboard Rule)**: Không hard-code số liệu trên Dashboard; toàn bộ KPI và tỷ lệ sử dụng kho phải được tính toán tự động dựa trên dữ liệu thực tế trong Database.

---

## 6. MAPPING API VÀ CƠ SỞ DỮ LIỆU (API & DATABASE MAPPING)

### 6.1 Bảng dữ liệu chính (Database Entities)
- **`packages`**: `id`, `package_code`, `name`, `category`, `quantity`, `unit`, `location_id`, `status`, `created_at`, `updated_at`
- **`locations`**: `id`, `location_code`, `zone`, `rack`, `slot`, `capacity`, `occupied`, `status`
- **`inbound_orders`**: `id`, `inbound_code`, `package_id`, `quantity`, `location_id`, `status` (`PENDING`, `CONFIRMED`), `notes`, `created_at`
- **`outbound_orders`**: `id`, `outbound_code`, `package_id`, `quantity`, `status` (`PENDING`, `PICKING`, `SHIPPED`), `created_at`
- **`activities`**: `id`, `activity_type` (`INBOUND`, `OUTBOUND`, `MOVE`, `UPDATE`, `DELETE`), `package_code`, `location_code`, `description`, `timestamp`

### 6.2 Chuẩn Endpoint API Mapping
- `GET /api/dashboard` - Lấy KPI, Utilization, Hoạt động gần đây & Alert.
- `GET /api/packages` - Lấy danh sách kiện hàng (Search, Filter).
- `POST /api/packages` - Thêm kiện hàng mới.
- `GET /api/packages/{id}` - Xem chi tiết kiện hàng & Lịch sử vị trí.
- `PUT /api/packages/{id}` - Cập nhật thông tin / Di chuyển vị trí kiện.
- `DELETE /api/packages/{id}` - Xóa kiện hàng.
- `GET /api/inbound` & `POST /api/inbound` - Quản lý & Tạo phiếu nhập kho.
- `POST /api/inbound/{id}/confirm` - Xác nhận nhập kho (PENDING -> CONFIRMED).
- `GET /api/outbound` & `POST /api/outbound` - Quản lý & Tạo phiếu xuất kho.
- `POST /api/outbound/{id}/pick` - Chuyển PENDING -> PICKING.
- `POST /api/outbound/{id}/ship` - Chuyển PICKING -> SHIPPED (Trừ inventory).
- `GET /api/locations` - Lấy danh sách vị trí & trạng thái lấp đầy.
- `GET /api/locations/{id}` - Xem chi tiết vị trí & các kiện chứa bên trong.
- `GET /api/activities` - Lấy lịch sử hoạt động hệ thống.

---

## 7. UI BEHAVIOR, STATES VÀ TRẢI NGHIỆM NGƯỜI DÙNG

### 7.1 Toast Notification System
- Tất cả thông báo thành công hoặc thất bại đều dùng **Toast UI Component** góc màn hình.
- **Tuyệt đối không dùng `alert()` mặc định của trình duyệt**.

### 7.2 Loading States
- Khi đang tải API: Hiển thị Skeleton loader hoặc Spinner tại vị trí tương ứng (Bảng, KPI Card, Map). Không để màn hình trắng hoặc giật lag.

### 7.3 Empty States
- Khi bảng hoặc danh sách không có dữ liệu: Hiển thị biểu tượng trống kèm thông điệp rõ ràng: `"Không có dữ liệu"`.

### 7.4 Error States & Graceful Fallback
- Khi API call gặp sự cố: Hiển thị Banner / Card thông báo `"Không thể tải dữ liệu."` kèm nút **"Thử lại"** (Retry). Ứng dụng không bao giờ bị crash.

### 7.5 Confirmation Modals
- Thao tác nguy hiểm (Xóa kiện hàng) bắt buộc phải có Modal xác nhận trước khi thực thi.

---

## 8. KẾ HOẠCH BÁO CÁO VÀ BƯỚC TIẾP THEO

- Tài liệu phân tích đầy đủ đã được ghi nhận vào [`docs/WEB_FUNCTIONALITY.md`](file:///c:/Users/chovy/Desktop/SMART%20WAREHOUSE/docs/WEB_FUNCTIONALITY.md).
- Toàn bộ thiết kế đảm bảo tuân thủ 100% phạm vi đề tài Smart Warehouse Demo và quy trình 35 điều khoản yêu cầu.
- **Trạng thái**: Đang chờ xác nhận từ User để chuyển sang giai đoạn phát triển codebase!
