# 🌐 LearnSphere API Design Standard (Simplified & Consistent)

Bộ quy tắc này được tinh chỉnh để phù hợp hoàn hảo với kiến trúc hiện tại của dự án YaYa.

## 1. RESTful Principles (Mapping to MediatR)

- **Resource Naming**: Luôn dùng danh từ số nhiều, lowercase, phân cách bằng dấu gạch ngang.
  - ✅ `/api/course-enrollments`
  - ✅ `/api/marketing-campaigns`
- **HTTP Methods Strategy**:
  - `GET`: Mapping với MediatR **Query**. Trả về dữ liệu (T), không thay đổi trạng thái.
  - `POST`: Mapping với MediatR **Command** (Create). Trả về `201 Created` hoặc `Ok(T)`.
  - `PUT/PATCH`: Mapping với MediatR **Command** (Update). Trả về `Ok(T)` hoặc `NoContent`.
  - `DELETE`: Mapping với MediatR **Command** (Delete). Trả về `200 Ok` hoặc `204 No Content`.

## 2. Response Structure (LearnSphere Way)

Dự án sử dụng mô hình phản hồi trực tiếp từ `Result<T>`:

- **Thành công (Success)**:
  - Trả về trực tiếp Object dữ liệu `T`.
  - Ví dụ: `[ { "id": 1, "name": "Banner 1" } ]`.
- **Lỗi Logic (Logic Error)**:
  - Trả về một chuỗi `string` duy nhất mô tả lỗi.
  - Ví dụ: `"Khóa học đã tồn tại trong giỏ hàng"`.
- **Lỗi Validation (FluentValidation Error)**:
  - Trả về một **Dictionary** các lỗi chi tiết (Key là tên trường, Value là mảng các lỗi).
  - Định dạng: `{ "FieldName": ["Error Message 1", "Error Message 2"] }`.
  - Ví dụ: `{ "Title": ["Tiêu đề không được để trống"], "ImageUrl": ["Định dạng ảnh không hợp lệ"] }`.

## 3. Status Code Mapping

Sử dụng kết quả từ `Result<T>` để trả về mã HTTP phù hợp:
- **200 OK / 201 Created**: Khi `IsSuccess = true`.
- **400 Bad Request**: Cho các lỗi logic nghiệp vụ (với message string).
- **422 Unprocessable Entity**: Cho các lỗi Validation (với dictionary error).
- **401 Unauthorized**: Lỗi chưa đăng nhập.
- **403 Forbidden**: Lỗi không có quyền truy cập.
- **404 Not Found**: Khi không tìm thấy tài nguyên.

## 4. API Design Checklist (Kiểm tra khi Code)
- [ ] URL có sử dụng số nhiều và kebab-case không? (e.g. `/api/marketing-campaigns`)
- [ ] Khi thành công, có trả về trực tiếp Object/List không?
- [ ] Khi lỗi logic, có trả về chuỗi `string` thông báo không?
- [ ] Khi lỗi validation, có trả về Dictionary lỗi theo từng trường không?
- [ ] Đã có các Attribute `[ProducesResponseType]` để tài liệu hóa Swagger chưa?
