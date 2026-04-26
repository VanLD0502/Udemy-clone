# Documentation: GeminiAIService.cs

## Mục đích
Cung cấp các tính năng trí tuệ nhân tạo (AI) thông qua Google Gemini API để chuẩn hóa và hiểu ý định tìm kiếm của người dùng.

## Input / Output
- **Input:** Search query thô (`py`, `js`, `machine`).
- **Output:** Query đã chuẩn hóa (`Python`, `JavaScript`, `Machine Learning`).

## Side Effects
- External API: Giao tiếp qua HTTP với Google Generative AI API.

## Logic phức tạp
- **Prompt Engineering:** Sử dụng hệ thống prompt chuyên dụng để ép AI chỉ trả về tên chủ đề chính xác, không thừa thãi, giúp tích hợp trực tiếp vào câu query DB.
- **Normalization Strategy:** Chỉ thực hiện chuẩn hóa với các query ngắn (< 20 ký tự) để tối ưu chi phí và độ chính xác.

## Liên kết
- File liên quan: `[IAIService.cs](../../../ELearning.Application/Interfaces/IAIService.cs)`
- File liên quan: `[GetPublishedCoursesQuery.cs](../../../ELearning.Application/Features/Courses/Queries/GetPublishedCourses/GetPublishedCoursesQuery.cs)`
