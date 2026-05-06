# ĐẶC TẢ KỸ THUẬT: LUỒNG ĐĂNG KÝ KHÓA HỌC (ENROLLMENT SPECIFICATION)

## 📌 1. Tổng quan (Overview)
Tài liệu này đặc tả logic xử lý cho việc đăng ký khóa học, bao gồm luồng Giỏ hàng truyền thống và luồng "Mua ngay/Đăng ký ngay" siêu tốc.

---

## ⚙️ 2. Các thành phần hệ thống (System Components)

### 2.1. Backend (Cấu trúc hiện tại)
- **Controller**: `CheckoutController` (Phụ trách tiếp nhận yêu cầu thanh toán).
- **Handler**: `CreateOrderHandler` (Xử lý tạo đơn hàng và gọi cổng thanh toán).
- **Enrollment**: `EnrollCourseHandler` (Xử lý cấp quyền học sau khi đơn hàng thành công).

### 2.2. Frontend (Yêu cầu mới)
- **Course Detail Page**: Cần phân loại hiển thị giữa khóa học Free và Paid.
- **Nút "Enroll Now" (Free)**: Bỏ qua giỏ hàng, đăng ký và vào học ngay.
- **Nút "Buy Now" (Paid)**: Bỏ qua giỏ hàng, đi thẳng tới trang thanh toán cho 1 khóa duy nhất.

---

## 🛠️ 3. Đặc tả Logic xử lý (Detailed Logic)

### 3.1. Phân loại Đơn hàng (OrderType)
- `Cart`: Lấy danh sách sản phẩm từ bảng `CartItems` của người dùng.
- `Direct`: Lấy sản phẩm dựa trên `CourseId` được truyền trực tiếp trong Command.

### 3.2. Luồng xử lý khóa học Miễn phí (Free Course Flow)
1. **Input**: `CreateOrderCommand` với `CourseId` và `OrderType = Direct`.
2. **Validation**: Kiểm tra giá khóa học tại thời điểm tạo đơn hàng.
3. **Auto-Complete**: Nếu `Price == 0`:
    - Gán `OrderStatus = Paid`.
    - Gán `Provider = Internal`.
    - Kích hoạt `EnrollCourseHandler` ngay lập tức (In-process hoặc Queue).
4. **Output**: Trả về tín hiệu thành công để FE chuyển hướng người dùng vào trang học tập.

### 3.3. Luồng "Mua ngay" trả phí (Paid Buy Now Flow)
1. **Input**: Tương tự luồng Free nhưng kèm theo `ProviderKey` (Stripe, PayPal, VNPay...).
2. **Process**: Tạo đơn hàng chờ thanh toán (Pending) và trả về `RedirectUrl` của cổng thanh toán.

---

## 🔗 4. Ý tưởng kết nối FE -> BE (Sắp tới)
*(Phần này sẽ được cập nhật sau khi thảo luận chi tiết về giao diện và cách truyền dữ liệu)*

---

## 📋 5. Danh sách nhiệm vụ (Task List)
- [ ] Định nghĩa `OrderType` trong Domain.
- [ ] Cập nhật `CreateOrderCommand` (Thêm `CourseId`, `OrderType`).
- [ ] Refactor `CreateOrderHandler` để hỗ trợ logic `Direct`.
- [ ] Xây dựng Endpoint API hỗ trợ luồng nhanh.
- [ ] Tích hợp FE gọi API mới.

---
*Tài liệu này là "Kim chỉ nam" cho việc triển khai code cuối cùng.*
