# Documentation: NotificationManager.tsx

## Input/Output
- **Input:** 
  - `accessToken`: JWT Token từ `useAuthStore` để thiết lập kết nối SignalR.
  - `ReviewAuthorizationPayload`: Dữ liệu từ `ReviewNotificationHub` khi có yêu cầu phê duyệt.
- **Output:**
  - Gọi `addNotification()` để đẩy thông báo vào Zustand store.
  - Hiển thị `toast` Notify trực quan cho người dùng.

## Side Effects
- **SignalR Connection:** Tự động kết nối/ngắt kết nối với 2 Hub: `review-notifications` và `notifications`.
- **Store Sync:** Trigger `fetchCart()` và `fetchNotifications()` để đồng bộ dữ liệu toàn cục khi nhận tín hiệu từ Server.

## Logic phức tạp
- **Mapping Type:** Sử dụng `mapBackendTypeToFrontend` để chuyển đổi enum từ Backend sang định dạng snake_case của Frontend (đảm bảo hiển thị Icon/Color đúng loại).
- **Cleanup:** Sử dụng `isMounted` và `offRequested`/`offResponded` trong `useEffect` cleanup để tránh memory leak và duplicate listener khi component re-render.
