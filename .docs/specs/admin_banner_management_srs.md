# Đặc tả Yêu cầu (SRS): Hệ thống Quản lý Banner & Chiến dịch (Admin)

## 1. Context (Bối cảnh)
LearnSphere cần một giao diện quản trị mạnh mẽ để quản lý các nội dung quảng bá (Banner) và các chiến dịch giảm giá toàn cầu (Global Campaigns). Hệ thống này cho phép Admin điều khiển những gì hiển thị trên Landing Page của người dùng mà không cần can thiệp vào code.

## 2. User Story (Câu chuyện người dùng)
- **As an Admin**, tôi muốn giao diện được chia thành 3 phần rõ rệt: Header (Tabs), Middle (Search/List), và Footer (Live Rendering).
- **As an Admin**, tôi muốn thấy Tab "Edit" xuất hiện động trên Header khi đang chỉnh sửa một mục cụ thể.
- **As an Admin**, tôi muốn nhấn vào icon "Con mắt" (Preview) để xem trước Banner đơn lẻ trước khi lưu hoặc xuất bản.
- **As an Admin**, tôi muốn thấy những Banner đang Active được render thực tế ở cuối trang để kiểm tra sự hiển thị trên Landing Page.

## 3. Functional Requirements (Yêu cầu chức năng)
- **Hệ thống Tabs Động**:
    - Mặc định: `[Campaign]` | `[Banner]`.
    - Khi Edit: `[Campaign]` | `[Banner]` | `[Edit: {Tên Item}]`.
- **Thanh Hành động (Action Bar)**:
    - Nút "Thêm mới".
    - Icon "Con mắt" (Preview) nằm cạnh nút thêm: Mở Modal/Section render `Banner.tsx` cho item đang thao tác.
- **Quản lý Danh sách (Middle Section)**:
    - Tìm kiếm (Search) & Lọc (Filter).
    - Render List Banner (dạng hàng ngang hoặc bảng) kèm phân trang.
    - Highlight Item: Khi nhấn Edit, Item đó đổi màu nền nổi bật.
- **Live Footer Rendering**: Tự động render component `Banner.tsx` ở cuối trang cho tất cả Banner có trạng thái `IsActive = true`.

## 4. Non-Functional Requirements (Yêu cầu phi chức năng)
- **Security**: Chỉ User có Role `Admin` mới có quyền truy cập các endpoint này.
- **Performance**: Danh sách banner phải được load nhanh, hỗ trợ phân trang hoặc scrolling mượt mà.
- **Aesthetics**: Giao diện theo phong cách "Lucid Curator" (Glassmorphism, Vibrant colors).

## 5. Flow of Events (Luồng sự kiện)

### Happy Path: Tạo Global Campaign
1. Admin chọn "Tạo Chiến dịch mới".
2. Hệ thống hiển thị form yêu cầu: Thông tin Coupon (Code, Giá trị, Hạn dùng) & Thông tin Banner (Tiêu đề, Ảnh, Link).
3. Admin nhập liệu và xem Preview Banner hiển thị bên cạnh.
4. Admin nhấn "Lưu".
5. Hệ thống thực hiện:
   - Lưu Coupon vào DB.
   - Lưu Banner vào DB (liên kết với CouponCode).
   - Hiển thị thông báo thành công và quay lại danh sách.

### Alternative Flow: Coupon đã tồn tại
- Tại bước 4, nếu Coupon Code đã bị trùng, hệ thống báo lỗi và yêu cầu Admin đổi Code khác trước khi cho phép lưu.

### Mermaid Flowchart:
```mermaid
graph TD
    A[Bắt đầu] --> B{Chọn loại tạo?}
    B -- Chỉ Banner --> C[Nhập thông tin Banner]
    B -- Global Campaign --> D[Nhập Coupon & Banner]
    C --> E[Xem Preview]
    D --> E
    E --> F[Nhấn Lưu]
    F --> G{Validate?}
    G -- Lỗi --> H[Hiển thị thông báo lỗi]
    H --> E
    G -- Hợp lệ --> I[Lưu vào Database]
    I --> J[Thông báo thành công & Kết thúc]
```

## 6. Acceptance Criteria (Tiêu chí nghiệm thu)
- **Scenario: Tạo Banner lẻ thành công**
  - **Given**: Admin đang ở trang quản lý Banner.
  - **When**: Admin nhập đầy đủ thông tin hợp lệ và nhấn "Lưu".
  - **Then**: Một Banner mới được tạo và xuất hiện trong danh sách.
- **Scenario: Tạo Global Campaign thành công**
  - **Given**: Admin nhập Coupon Code "SALE50" và thông tin Banner.
  - **When**: Nhấn "Lưu".
  - **Then**: Cả Coupon "SALE50" và Banner liên kết đều phải được tạo trong DB.

## 7. Rules (Quy tắc nghiệp vụ)
- Banner có `EndDate` nhỏ hơn thời gian hiện tại sẽ tự động không hiển thị ở phía Client (đã xử lý ở Backend Query).
- `DisplayOrder` càng nhỏ thì Banner hiển thị càng sớm.
- Không cho phép xóa Coupon nếu chiến dịch đang hoạt động (IsActive = true).

## 8. UI/UX States (Trạng thái giao diện)
- **Loading**: Sử dụng Skeleton cards cho danh sách Banner.
- **Empty**: Hiển thị minh họa "Chưa có banner nào" kèm nút "Tạo ngay".
- **Error**: Toast message đỏ khi lưu thất bại (trùng code, lỗi server).

## 9. Data Dictionary (Từ điển dữ liệu)
- **Banner**: Id, Title, Subtitle, ImageKey, LinkUrl, IsActive, DisplayOrder, StartDate, EndDate.
- **Global Coupon**: Coupon Code, Start Date, End Date, Banner Title, Banner Subtitle, Banner Image, Banner Link.
- **Lưu ý**: Loại bỏ `Discount Value` và `Usage Limit` khỏi yêu cầu đầu vào của Admin tại màn hình này.
