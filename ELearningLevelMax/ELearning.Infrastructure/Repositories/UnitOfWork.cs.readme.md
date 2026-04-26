# Documentation: UnitOfWork.cs

## Mục đích
Đóng vai trò là điểm kết nối (Glue) chính giữa Application Layer và Database, quản lý vòng đời của các Repositories và đảm bảo tính toàn vẹn dữ liệu thông qua Transaction.

## Input / Output
- **Input:** `AppDbContext` (EF Core context).
- **Output:** Các instance của `ICourseRepository`, `ICurriculumRepository` và phương thức truy cập Generic Repository `Repository<T>()`.

## Side Effects
- DB: Quản lý Transaction (`BeginTransactionAsync`, `CommitAsync`, `RollbackAsync`) và thực thi lưu thay đổi (`SaveChangesAsync`).

## Logic phức tạp
- **Repository Caching:** Sử dụng `ConcurrentDictionary` để lưu trữ và tái sử dụng các instance Generic Repository, tránh việc khởi tạo dư thừa trong cùng một request.

## Liên kết
- File liên quan: `[IUnitOfWork.cs](../../../ELearning.Application/IRepositories/IUnitOfWork.cs)`
- File liên quan: `[GenericRepository.cs](./GenericRepository.cs)`
