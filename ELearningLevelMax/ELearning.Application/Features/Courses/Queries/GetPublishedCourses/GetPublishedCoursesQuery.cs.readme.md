# Documentation: GetPublishedCoursesQuery.cs

## Mục đích
Truy vấn danh sách các khóa học đã xuất bản (Published) với các tiêu chí lọc nâng cao, phân trang offset và sắp xếp linh động.

## Input / Output
- **Input:** `GetPublishedCoursesQuery`
    - `SearchQuery`: Từ khóa tìm kiếm thô từ người dùng.
    - `TopicIds`: Danh sách ID chủ đề lọc (Hỗ trợ Faceted Search).
    - `CategoryId`, `Level`, `MinRating`: Các tiêu chí lọc đặc thù.
    - `SortBy`, `Offset`, `Limit`: Thông số phân trang và sắp xếp.
- **Output:** `Result<CoursesSearchResultDto>`
    - `Courses`: Danh sách khóa học khớp với từ khóa đã được AI chuẩn hóa.
    - `OriginalQuery`: Từ khóa nguyên bản của người dùng.
    - `NormalizedQuery`: Từ khóa do AI diễn giải (ví dụ: 'py' -> 'Python').

## Side Effects
- **External API:** Gọi Gemini AI để chuẩn hóa từ khóa nếu `SearchQuery` không rỗng.
- **DB:** Thực hiện lệnh `SELECT` (Read-only) thông qua `IUnitOfWork`.

## Logic phức tạp
- **AI Search Intelligence:** Trước khi query DB, handler gửi từ khóa tới `IAIService` để "chuẩn hóa". Nếu AI tìm thấy tên chủ đề đầy đủ hơn (ví dụ: 'js' -> 'JavaScript'), từ khóa đó sẽ được dùng làm `effectiveQuery` để tăng độ chính xác của kết quả.
- **Faceted Search Support**: Tích hợp với sidebar để lọc các khóa học dựa trên mảng `TopicIds` được chọn.
- **Price Matrix Integration**: Dùng `IPriceMatrixCache` để tính toán giá dựa trên `PriceTierId` và `CurrencyCode` của người dùng hiện tại (lấy từ `IIdentityService`).

## Liên kết
- Entity: `[Course](../../../../Domain/Entities/Course.cs)`
- DTO: `[CourseDto](../../../Dtos/Course/CourseDto.cs)`
- Interface: `[IUnitOfWork](../../../IRepositories/IUnitOfWork.cs)`
