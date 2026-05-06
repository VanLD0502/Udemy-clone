# Documentation: SearchSystem.tsx

## Mục đích
Hệ thống tìm kiếm thời gian thực (Real-time Suggestions) được tích hợp trên Header, cho phép người dùng xem nhanh các kết quả khóa học phù hợp khi đang gõ.

## Input / Output
- **Input:** `searchTerm` (từ khóa người dùng nhập vào ô tìm kiếm).
- **Output:**
    - Hiển thị danh sách 5 gợi ý khóa học (Thumbnail, Title, Instructor Name, Category).
    - Điều hướng người dùng sang trang `/search` khi nhấn Enter hoặc chọn "See all results".

## Side Effects
- **API Call:** Gọi endpoint `GET /api/courses/published` với `SearchQuery` và `Limit=5`.
- **Debounce:** Tích hợp logic `useDebounce` (300ms) để giảm số lượng request đến server.

## Logic phức tạp
- **Dropdown Visibility Control**: Quản lý trạng thái hiển thị dropdown dựa trên tiêu điểm (focus) và kết quả tìm kiếm. Sử dụng `AnimatePresence` từ Framer Motion để tạo hiệu ứng xuất hiện mượt mà.
- **Thumbnail Handling**: Tự động chuyển đổi `thumbnailKey` từ backend thành URL hoàn chỉnh thông qua `getMediaUrl`.

## Liên kết
- Component cha: `[Header.tsx](./Header.tsx)`
- Component phụ: `[CourseCard](../Landing/CourseCard.tsx)` (reuse thumbnail logic)
- Hook: `[useDebounce](../../hooks/useDebounce.ts)`
