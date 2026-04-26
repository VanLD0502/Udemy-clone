# Documentation: ReviewNotificationService.cs

## Input/Output
- **Input:** 
  - `receiverAdminId`: ID của Admin nhận thông báo.
  - `ReviewAuthorizationNotificationDto` / `ReviewAuthorizationResponseDto`: Payload chứa thông tin khóa học và lời nhắn.
- **Output:**
  - Gửi tín hiệu Real-time qua `ReviewNotificationHub`.
  - Trả về `Task` (Async).

## Side Effects
- **Database:** Lưu một bản ghi mới vào table `Notifications` thông qua `_notificationService.SaveAndNotifyAsync`.
- **SignalR:** Đẩy dữ liệu trực tiếp tới Client của người dùng cụ thể (Targeted Notification).

## Logic phức tạp
- **Dual Notification:** Vừa lưu DB (Persistence) vừa gửi SignalR (Real-time). Điều này đảm bảo nếu Admin offline lúc đó, họ vẫn thấy thông báo khi quay lại (fetch từ DB).
- **Type Assignment:** Tự động gán `NotificationType` tương ứng vào DTO trước khi gửi để Frontend có thể xử lý logic hiển thị mà không cần đoán.
