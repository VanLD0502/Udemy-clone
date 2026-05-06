# Script Reset Database và Seed lại từ đầu
Write-Host "--- Bắt đầu quy trình Reset Database ---" -ForegroundColor Cyan

# 1. Xóa Database cũ
Write-Host "1. Đang xóa Database cũ..." -ForegroundColor Yellow
dotnet ef database drop --force --project ELearning.Infrastructure --startup-project ELearning.Api

# 2. Update Database lên bản mới nhất
Write-Host "2. Đang tạo mới Database và áp dụng Migrations..." -ForegroundColor Yellow
dotnet ef database update --project ELearning.Infrastructure --startup-project ELearning.Api

# 3. Chạy App với flag --seed để nạp dữ liệu
Write-Host "3. Đang nạp dữ liệu mẫu (Seeding)..." -ForegroundColor Yellow
dotnet run --project ELearning.Api -- --seed

Write-Host "--- Hoàn tất Reset & Seed! ---" -ForegroundColor Green
