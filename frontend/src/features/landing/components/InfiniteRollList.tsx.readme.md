# Documentation: InfiniteRollList.tsx

## Mục đích
Danh sách khóa học hiển thị dạng cuộn ngang (Horizontal Scroll) với cơ chế nạp dữ liệu vô tận "gối đầu" (Overlap) để tạo trải nghiệm mượt mà trên Trang chủ.

## Input / Output
- **Input:** 
    - `title`: Tiêu đề của cụm danh sách.
    - `categoryId` (Optional): Lọc theo danh mục.
    - `sortBy` (Default: "Newest"): Tiêu chí sắp xếp.
- **Output:** 
    - Một dải danh sách khóa học có khả năng tự động nạp thêm khi cuộn đến cuối.
    - Giới hạn tối đa 5 lần nạp (load count) để bảo vệ hiệu năng.

## Side Effects
- **DB (Read):** Gọi endpoint `/api/courses/published` với cơ chế `Offset/Limit`.
- **Scroll Event:** Lắng nghe sự kiện cuộn của container để kích hoạt logic nạp thêm (`fetchItems`).

## Logic phức tạp
- **"Gối đầu" (Overlap) Pagination**:
    - Lần nạp 1: Offset 0, Limit 5.
    - Lần nạp n (n > 1): Offset = 3(n-1) + 1. (Ví dụ: Lần 2 lấy từ offset 4, limit 4).
    - Điều này đảm bảo bản ghi cuối cùng của page trước là bản ghi đầu tiên của page sau, tạo cảm giác danh sách không bị đứt đoạn (Continuity).
- **Framer Motion Layout**: Sử dụng `layout` prop và `AnimatePresence` để các phần tử mới xuất hiện với hiệu ứng trượt tự nhiên.

## Liên kết
- File liên quan: `[LandingPage.tsx](../../pages/LandingPage.tsx)`
- Component phụ: `[CourseCard](./CourseCard.tsx)`
