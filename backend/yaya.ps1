param (
    [Parameter(Mandatory=$false)]
    [string]$Action,

    [Parameter(Mandatory=$false)]
    [string]$Name,

    [Parameter(Mandatory=$false)]
    [string]$Project
)

$PROJECT_INFRA = "ELearning.Infrastructure"
$PROJECT_API = "ELearning.Api"
$PROJECT_APP = "ELearning.Application"
$PROJECT_DOMAIN = "ELearning.Domain"
$PROJECT_WORKER = "ELearning.VideoWorker"

switch ($Action) {
    "run" {
        $target = $PROJECT_API
        if ($Project -eq "worker") { $target = $PROJECT_WORKER }

        # Write-Host "==> Dang don dep cac tien trinh cu..." -ForegroundColor Yellow
        # taskkill /IM "ELearning.Api.exe" /F 2>$null
        # taskkill /IM "dotnet.exe" /F 2>$null
        
        Write-Host "==> Dang khoi chay du an [$target]..." -ForegroundColor Green
        dotnet run --project $target/$target.csproj
    }

    "add-pkg" {
        if (-not $Name -or -not $Project) {
            Write-Host "Loi: Thieu tham so. Cu phap: .\yaya.ps1 add-pkg [TenThuVien] [Api|Infra|App|Domain]" -ForegroundColor Red
            return
        }
        
        $target = ""
        switch ($Project.ToLower()) {
            "api" { $target = $PROJECT_API }
            "infra" { $target = $PROJECT_INFRA }
            "app" { $target = $PROJECT_APP }
            "domain" { $target = $PROJECT_DOMAIN }
            Default { $target = $Project }
        }

        Write-Host "==> Dang cai dat thu vien '$Name' vao du an '$target'..." -ForegroundColor Cyan
        dotnet add $target/$target.csproj package $Name
    }

    "remove-pkg" {
        if (-not $Name -or -not $Project) {
            Write-Host "Loi: Thieu tham so. Cu phap: .\yaya.ps1 remove-pkg [TenThuVien] [Api|Infra|App|Domain]" -ForegroundColor Red
            return
        }
        
        $target = ""
        switch ($Project.ToLower()) {
            "api" { $target = $PROJECT_API }
            "infra" { $target = $PROJECT_INFRA }
            "app" { $target = $PROJECT_APP }
            "domain" { $target = $PROJECT_DOMAIN }
            Default { $target = $Project }
        }

        Write-Host "==> Dang go bo thu vien '$Name' khoi du an '$target'..." -ForegroundColor Yellow
        dotnet remove $target/$target.csproj package $Name
    }

    "mig-add" {
        if (-not $Name) {
            Write-Host "Loi: Vui long nhap ten Migration. Vi du: .\yaya.ps1 mig-add MyNewMigration" -ForegroundColor Red
            return
        }
        Write-Host "==> Dang them Migration: $Name..." -ForegroundColor Cyan
        dotnet ef migrations add $Name --project $PROJECT_INFRA --startup-project $PROJECT_API
    }

    "mig-up" {
        Write-Host "==> Dang cap nhat Database..." -ForegroundColor Cyan
        dotnet ef database update --project $PROJECT_INFRA --startup-project $PROJECT_API
    }

    "kill" {
        Write-Host "==> Dang tieu diet cac tien trinh BE dang chay ngam..." -ForegroundColor Yellow
        taskkill /IM "ELearning.Api.exe" /F 2>$null
        # taskkill /IM "dotnet.exe" /F 2>$null
        Write-Host "Xong!" -ForegroundColor Green
    }

    "clean" {
        Write-Host "==> Dang don dep triet de (Xoa bin/obj)..." -ForegroundColor Cyan
        Get-ChildItem -Path . -Include bin,obj -Recurse | ForEach-Object {
            Write-Host "  Xoa: $($_.FullName)" -ForegroundColor Gray
            Remove-Item -Path $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
        }
        Write-Host "Hoan tat!" -ForegroundColor Green
    }

    "rebuild" {
        Write-Host "==> Dang don dep va Build lai toan bo Backend..." -ForegroundColor Cyan
        # Goi logic clean truoc khi build
        Get-ChildItem -Path . -Include bin,obj -Recurse | ForEach-Object {
            Remove-Item -Path $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
        }
        dotnet build
    }

    "help" {
        Write-Host "He thong ho tro lenh YaYa:" -ForegroundColor Green
        Write-Host "  run [api|worker]        : Chay du an BE trong cua so hien tai"
        Write-Host "  clean                   : Don dep triet de (Xoa bin/obj)"
        Write-Host "  rebuild                 : Build lai sach se du an (da bao gom clean)"
        Write-Host "  add-pkg [Pkg] [Proj]    : Cai thu vien (Proj: Api, Infra, App, Domain)"
        Write-Host "  remove-pkg [Pkg] [Proj] : Go thu vien"
        Write-Host "  mig-add [Name]          : Them migration moi"
        Write-Host "  mig-up                  : Cap nhat database"
        Write-Host "  kill                    : Tat cac tien trinh BE bi treo"
    }

    Default {
        Write-Host "Lenh khong hop le. Go '.\yaya.ps1 help' de xem danh sach lenh." -ForegroundColor Yellow
    }
}
