# LearnSphere E-Learning - Architecture & Style Guide

Đây là bộ quy chuẩn Kỹ năng (Skills), Kiến trúc (Architecture) và Phong cách thiết kế (Style Guide) chính thức cho dự án LearnSphere E-Learning. Lệnh AI Assistant thao tác trên dự án này phải đọc và tuân thủ các quy tắc trong đây.

---

## Phần 1: QUY CHUẨN FRONTEND (REACT + TAILWIND V4)

### 1. Tech Stack
*   **Core:** React 19.2 + TypeScript 5.9 + Vite 7.
*   **Styling:** Tailwind CSS v4 (`@theme inline`, CSS Variables `oklch`).
*   **State Management:**
    *   **Zustand (Global):** `useAuthStore`, `useCartStore`, `useNotificationStore`
    *   **TanStack Query (Local/Server State):** Quản lý API cache.
*   **UI Primitives:** shadcn/ui (Radix UI) kết hợp `class-variance-authority` (CVA).
*   **Icon Library:** Ưu tiên **Lucide React**. Backup bằng Google Material Symbols.

### 2. Định nghĩa Biến Màu & Ánh sáng (CSS Variables)
Toàn bộ màu được định nghĩa tại `src/index.css` sử dụng hệ màu `oklch`. Không tự ý dùng hex hay các màu mặc định của Tailwind nếu có biến `--primary`.

*   `Primary (Blue)`: `--primary` dùng cho CTA, Button. Có fallback variant `hover:bg-primary/90`.
*   `Background`: Trắng (Light) `bg-white` hoặc Đen nhạt (Dark) `bg-slate-900`.
*   `Foreground`: Nhánh text tối (Light) `text-slate-900` hoặc text trắng (Dark) `text-white`.
*   **Quy ước Dark Mode:** Áp dụng biến class `dark:`. VD: `bg-slate-50 dark:bg-slate-800`.
*   **Đổ bóng:** Không dùng solid borders trừ khi cần. Thay vào đó dùng đổ bóng mềm `shadow-sm`, `shadow-lg`, `shadow-xl`.

### 3. Component Patterns
Mọi component tái sử dụng phải nằm trong `src/components/ui/` theo pattern CVA:
```tsx
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("base-classes...", {
  variants: {
    variant: { default: "...", outline: "..." },
    size: { default: "h-9 px-4", sm: "h-8" }
  }
});
```
**Quy tắc chung khi clone UI / viết Layout mới:**
1.  **Dùng Soft Colors:** Text phụ dùng `text-slate-500 dark:text-slate-400`. Background khối phân cách dùng `bg-slate-50 dark:bg-slate-800`.
2.  **Card Layout:** Luôn có padding rộng (breathing room), bo góc `rounded-xl`, class mặc định: `bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm`.
3.  **Dropdowns:** Các dạng overlay (Giỏ hàng, Thông báo) phải bọc trong component `BaseDropdown`, dùng `max-h` phối hợp custom scrollbar.
4.  **Micro-animations:** 
    *   Nút bấm/Card: Add thêm class `transition-all active:scale-95 group-hover:scale-105`.
    *   Layout/Mounting: Dùng **Framer Motion** cho các modal, banner (slide animation).

### 4. Quy trình sử dụng AI Builder (Stitch MCP) cho LearnSphere
Nếu có thay đổi/tạo mới UI bằng Stitch (Google Agent Builder), vui lòng copy cấu trúc prompt sau:
> "Thiết kế màn hình XYZ. Layout Minimalist, Editorial, Soft shadows. Cần hỗ trợ Light / Dark mode. Dùng tông Blue Primary (`#0d7ff2`). Nền card màu trắng viền xám nhạt (`border-slate-200`), bo góc 8px-10px. Dùng icon bo tròn (Lucide style). Padding lớn tạo khoảng trắng. Bắt buộc tạo dữ liệu mẫu giống thật."

---

## Phần 2: QUY CHUẨN BACKEND (.NET 8 / CLEAN ARCHITECTURE)

### 1. Kiến trúc phân tầng 
Hệ thống ép sử dụng Clean Architecture nguyên khối:
*   `ELearning.Domain`: Data Entity, Enum, Base exception (Core - không tham chiếu project khác).
*   `ELearning.Application`: Xử lý Use Cases bằng **CQRS (MediatR)**, DTOs, Interface quy định giao tiếp.
*   `ELearning.Infrastructure`: Nơi cài đặt DbContext (EF Core 8), Redis, Stripe, S3 Storage.
*   `ELearning.Api`: Lớp cuối. Mọi API call Controllers chỉ được nhận request và ném vào MediatR. *Cấm viết Entity/Repository call ở đây!*

### 2. Thao tác Database & CQRS
*   **UnitOfWork Pattern:** Tuyệt đối không tiêm `DbContext` vào Logic. Lên DB cập nhật thì bắt buộc đi qua `IUnitOfWork`.
*   **Transaction:** Bất cứ khi nào insert/update DB, phải tuân thủ luồng sau (Đề phòng crash / race conditions):
    ```csharp
    await _unitOfWork.BeginTransactionAsync(token);
    try {
        _unitOfWork.Repository<MyEntity>().Add(item);
        await _unitOfWork.SaveChangesAsync(token);
        await _unitOfWork.CommitAsync(token);
    } catch {
        await _unitOfWork.RollbackAsync(token);
    }
    ```
*   **Result Model:** Không quăng HTTP Exceptions từ Application tầng dưới lên API. Mọi Command/Query trả về object `Result<T>` (`Result.Success` hoặc `Result.Failure`).

### 3. Xử lý Logic Nghiệp vụ Core
- **Asynchronous Processing:** Các tác vụ chạy lâu (Gửi mail, Sync từ Webhook payment) dùng Hangfire. **Riêng Transcode video HLS** BẮT BUỘC sử dụng **RabbitMQ** để xử lý hàng đợi worker riêng.
- **Real-time Notifications:** Frontend dùng `@microsoft/signalr`. Ở Backend, khi cần báo về (VD: Cart Updated), hãy gọi interface `INotificationService.NotifyCartUpdatedAsync(userId)`. 
- **Xử lý Đa tiền tệ:** Giá (`VND`/`USD`) khóa học không fix cứng ở bảng Course, Backend phải gọi `IPriceMatrixCache.GetPrice(PriceTierId, currencyCode)` mỗi khi Render hoặc Sync bill.
- **Namespace Features (Application):** Khi đặt tên namespace cho feature (VD: `Features/Courses`), hãy dùng **số nhiều (Plural)** để tránh trùng tên với Model Entity ở tầng Domain (VD: `Course`).
- **Bảo mật Info Query:** Khi join DB, cấm lạm dụng `.Include(c => c.User)` vì load vô số quan hệ thư viện, sẽ làm phình query. Hãy dùng Method Cache `_identityService.GetUserNameByIdAsync(userId)` nếu chỉ cần display tên.
