# API & Frontend Architecture: Admin Marketing Hub

## 📡 1. Hợp đồng API (Kế thừa & Mở rộng)

**Database**: SQL Server (ELearningDb)

### Endpoints
| Feature | Method | Endpoint | Existing | Description |
|:---|:---|:---|:---|:---|
| **Banners** | GET | `/api/banners` | ✅ | Lấy danh sách tất cả banner cho Admin |
| | POST | `/api/admin/campaigns/banner` | ✅ | Tạo mới banner lẻ |
| | PUT | `/api/admin/campaigns/banner/{id}` | 🆕 | Cập nhật thông tin banner |
| | DELETE | `/api/admin/campaigns/banner/{id}` | 🆕 | Xóa banner |
| **Campaigns**| GET | `/api/admin/campaigns/global` | 🆕 | Lấy danh sách chiến dịch toàn cầu |
| | POST | `/api/admin/campaigns/global-campaign`| ✅ | Tạo chiến dịch kèm banner |
| | PUT | `/api/admin/campaigns/global/{id}` | 🆕 | Cập nhật chiến dịch |
| | DELETE | `/api/admin/campaigns/global/{id}` | 🆕 | Xóa chiến dịch |

### Data Models (Kế thừa DTOs)
- **BannerDto**: Sử dụng `ELearning.Application.Features.Admin.Campaigns.DTOs.BannerDto`.
- **GlobalCampaignRequest**: Sử dụng `ELearning.Application.Features.Admin.Campaigns.Commands.CreateGlobalCampaign.CreateGlobalCampaignRequest`.

---

## 🛡️ 3. Business Rules (Quy tắc nghiệp vụ)

1. **Single Active Global Campaign**: Tại một thời điểm, chỉ có DUY NHẤT một Global Campaign (Banner + Coupon không thuộc Course nào) được phép ở trạng thái `IsActive = true`.
   - Khi Activate một Campaign mới, hệ thống tự động Deactivate tất cả các Global Campaign cũ.
2. **Data Relationship**: Chuyển từ liên kết `CouponCode` (string) sang `CouponId` (FK) trong bảng `Banner` để đảm bảo tính toàn vẹn dữ liệu.
3. **Soft Delete**: Các chiến dịch cũ không xóa vật lý mà chỉ chuyển `IsActive = false` để giữ lịch sử.

Giao diện sẽ được nhúng vào `Outlet` của `AdminPage.tsx`.

```
MarketingHubPage (Main Container)
├── MarketingTabs (Quản lý State Tab: Campaign | Banner | Edit)
├── MarketingActionBar (Nút Add + Icon Preview Eye)
├── MarketingUtilityBar (SearchBox + FilterDropdown)
├── ContentArea (Render dựa trên Tab active)
│   ├── BannerList (Table/Grid + Highlight Item + Pagination)
│   ├── CampaignList (Table + Highlight Item + Pagination)
│   └── MarketingForm (Cả Create & Update cho Banner/Campaign)
└── LivePreviewSection (Footer)
    └── BannerCarousel (Tái sử dụng @/features/landing/components/Banner.tsx)
```

### Nguyên tắc triển khai:
- **State Management**: Sử dụng `Zustand` để quản lý trạng thái Item đang được chọn (SelectedId) để đồng bộ giữa List, Form và Preview.
- **Form Handling**: Sử dụng `React Hook Form` tích hợp với `BannerDto`.
- **Real-time Preview**: Khi nhập liệu vào Form, State trong Zustand cập nhật -> `BannerCarousel` ở Footer render lại ngay lập tức.
- **Highlighting**: CSS Class động dựa trên `selectedId === item.id`.
