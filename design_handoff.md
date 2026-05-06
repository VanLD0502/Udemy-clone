# Design Handoff: Marketing Hub Admin (PC Full View)

## 🖼️ Giao diện Dashboard 5 Tầng (High-Fidelity - Sky Blue Theme)

Giao diện sử dụng hệ màu chuẩn của Project (#38bdf8) và cấu trúc phân tầng tối ưu cho Admin.

![Marketing Hub Dashboard - Final Sky Blue](https://lh3.googleusercontent.com/aida/ADBb0uiicYBy37Oqo_aymo9ad3Ju_mcC3FnESd62WFcjy2DmdSTmBM7IVOg9F74qAwZ5FV-e-hc6ts5zTxt656nT6GbB4RXU_3jbDciw9e146PVIBVyWCH1DjS66iRVBjxs9XPeJRq_C6LEMqOuWW3_YrctilCS27zSc-aE58A6OHQ3SlRdIdE90sF8Q7iuieqKgdz0vi6IZ0yincwzTsrn1SVHVFueClcDXQB_8fHCKKreU54gQQFwvAL98CSXr)

### 1. Header (Tabs ngang động)
- `[Global Campaigns]` | `[Banners]` | `[Edit: Summer Sale 2024]`.
- Tab **Edit** được highlight màu Sky Blue (#38bdf8) khi đang thao tác.

### 2. Action Bar (Hành động nhanh)
- Nút **Add New** (Màu Sky Blue #38bdf8).
- Icon **Preview (Eye)**: Kích hoạt Modal xem trước Banner đơn lẻ.

### 3. Utility Row (Tìm kiếm & Lọc)
- Thanh Search và Filter được thiết kế gọn gàng, bo góc 8px.

### 4. Main Content (Integrated Form)
- Một Card trắng lớn với viền `border-slate-200` chứa toàn bộ Form:
    - **Trái**: Title, Subtitle, Destination URL.
    - **Giữa**: Khu vực Upload Asset (Dashed border).
    - **Phải**: Coupon Code, Discount %, Start/End Date.
- Nút **Save Changes** đặt ở cuối Form hoặc trên Action Bar.

### 5. Live Footer Preview (BannerCarousel)
- Khu vực xem thực tế component `Banner.tsx` ở cuối trang, tự động cập nhật khi Admin nhập liệu ở Form trên.

## 🎨 Design Tokens (Project Standard)
- **Primary Color**: `#38bdf8` (Sky Blue).
- **Rounding**: `8px` (ROUND_EIGHT).
- **Border**: `1px solid #e2e8f0` (slate-200).
- **Typography**: Lexend (Headings), Inter (Body).
