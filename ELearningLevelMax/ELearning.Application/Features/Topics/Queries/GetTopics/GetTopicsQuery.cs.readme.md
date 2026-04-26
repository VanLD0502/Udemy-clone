# Documentation: GetTopicsQuery.cs

## Mục đích
Thực hiện truy vấn danh sách Topics dựa trên từ khóa tìm kiếm và thu hẹp kết quả (Faceted Search) theo các Topic đã chọn.

## Input / Output
- **Input:** `SearchTerm` (string), `TopicIds` (List<long>?).
- **Output:** `Result<List<TopicDto>>`.

## Side Effects
- DB: Truy vấn (Read-only) trên bảng `Topics` và `CourseTopics`.

## Logic phức tạp
- **Faceted Search:** Query sử dụng `CourseTopic` làm trung gian để lọc các Topic có liên quan đến search term hoặc các topic đã chọn. Nó đảm bảo trả về các Topic "liên quan" (co-occurring) trong cùng một khóa học.
- **Selection Persistence:** Đảm bảo các `TopicIds` đang được chọn luôn xuất hiện trong kết quả trả về ngay cả khi chúng không khớp với bộ lọc hiện tại, giúp người dùng có thể bỏ chọn dễ dàng.

## Liên kết
- File liên quan: `[IUnitOfWork.cs](../../../IRepositories/IUnitOfWork.cs)`
- File liên quan: `[Topic.cs](../../../../ELearning.Domain/Entities/Topic.cs)`
