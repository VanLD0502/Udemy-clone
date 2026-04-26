# Documentation: SearchPage.tsx

## Mục đích
Trang hiển thị kết quả tìm kiếm chi tiết, cho phép người dùng tùy chỉnh kết quả thông qua các bộ lọc (Danh mục, Cấp độ) và tiêu chí sắp xếp.

## Input / Output
- **Input:** URL Search Parameters (`q`, `categoryId`, `level`, `sortBy`).
- **Output:**
    - Danh sách kết quả khóa học dạng ngang (CourseSearchItem).
    - Sidebar bộ lọc tương tác.
    - Trạng thái Loading và Empty State khi không có kết quả.

## Side Effects
- **API Call:** Gọi đồng thời `GET /api/courses/published` (kèm query params) và `GET /categories` để lấy dữ liệu.
- **URL Manipulation:** Cập nhật URL parameters khi người dùng thay đổi bộ lọc để hỗ trợ Bookmark và nút Back/Forward của trình duyệt.

## Logic phức tạp
- **URL Syncing**: Sử dụng `useSearchParams` từ `react-router-dom` để đồng bộ trạng thái của bộ lọc với URL. Mọi thay đổi trên UI đều đi qua URL trước khi kích hoạt `useEffect` để nạp lại dữ liệu, đảm bảo "Single Source of Truth".
- **Dynamic Level Mapping**: Tự động sinh danh sách bộ lọc Level dựa trên `CourseLevel` enum từ `src/types/index.ts`.

## Liên kết
- Component con: `[CourseSearchItem](../components/Search/CourseSearchItem.tsx)`
- Component layout: `[Header](../components/Layouts/Header.tsx)`, `[LandingFooter](../components/Landing/LandingFooter.tsx)`
- API module: `[api](../../api/api.ts)`
