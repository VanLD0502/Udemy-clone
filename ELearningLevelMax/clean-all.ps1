# Script dọn dẹp sạch sẽ project .NET (Xóa bin/obj)
Write-Host "Đang dọn dẹp các thư mục bin và obj..." -ForegroundColor Cyan

Get-ChildItem -Path . -Include bin,obj -Recurse | ForEach-Object {
    Write-Host "Đang xóa: $($_.FullName)" -ForegroundColor Gray
    Remove-Item -Path $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Hoàn tất! Bây giờ bạn có thể chạy 'dotnet run' lại." -ForegroundColor Green
