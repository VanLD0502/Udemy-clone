---
name: learnsphere-design
description: Design System hoàn chỉnh của LearnSphere (The Lucid Curator). Bao gồm bảng màu (xanh nhạt chủ đạo, chữ đen, nền trắng), typography, spacing, component patterns, animation, dark mode, và các quy tắc thẩm mỹ bắt buộc.
---

# LearnSphere Design System — "The Lucid Curator"

## Khi nào dùng Skill này?
- Khi code bất kỳ giao diện nào (component, page, layout).
- Khi cần chọn màu sắc, font chữ, khoảng cách.
- Khi cần review thẩm mỹ giao diện.
- Khi cần đảm bảo tính nhất quán giữa các trang.

---

## 1. TRIẾT LÝ THIẾT KẾ

> "Màn hình là tấm canvas kỹ thuật số, không phải lưới ô vuông."

- **Tông màu chủ đạo:** Xanh nhạt (sky-blue) trên nền trắng, chữ đen/xám đậm.
- **Cảm giác tổng thể:** Sạch sẽ, thoáng đãng, chuyên nghiệp, premium.
- **Quy tắc vàng:** Nếu giao diện "trống", hãy thêm NHIỀU whitespace hơn, KHÔNG phải thêm component.

---

## 2. BẢNG MÀU

### Light Mode (Mặc định)

| Vai trò | Giá trị Tailwind | Hex tham chiếu | Ghi chú |
|:--------|:-----------------|:---------------|:--------|
| **Nền trang** | `bg-white` / `bg-background` | `#FFFFFF` | Trắng tinh |
| **Nền card** | `bg-white` | `#FFFFFF` | Trắng, phân biệt bằng shadow |
| **Chữ chính** | `text-slate-900` | `#0f172a` | Đen xám đậm, dễ đọc |
| **Chữ phụ** | `text-slate-500` | `#64748b` | Xám trung |
| **Chữ mờ** | `text-slate-400` | `#94a3b8` | Xám nhạt (captions) |
| **Màu chủ đạo (Primary)** | `text-primary` / `bg-primary` | `#0d7ff2` | Xanh dương nhạt |
| **Primary hover** | `hover:bg-blue-700` | `#1d4ed8` | Xanh đậm hơn |
| **Accent xanh lá** | `text-emerald-600` | `#059669` | Giảm giá, thành công |
| **Destructive** | `text-red-500` | `#ef4444` | Lỗi, xóa |
| **Viền** | `border-slate-200` | `#e2e8f0` | Nhạt, tinh tế |
| **Viền nhẹ** | `border-slate-100` | `#f1f5f9` | Phân cách rất nhẹ |
| **Nền hover** | `hover:bg-slate-50` | `#f8fafc` | Hover nhẹ nhàng |
| **Focus ring** | `focus:ring-indigo-500/10` | — | Ring mờ xanh |

### Dark Mode

| Vai trò | Giá trị Tailwind | Ghi chú |
|:--------|:-----------------|:--------|
| **Nền trang** | `dark:bg-slate-900` | "Deep Obsidian" |
| **Nền card** | `dark:bg-slate-900` hoặc `dark:bg-slate-800` | Nhạt hơn nền |
| **Chữ chính** | `dark:text-white` | Trắng |
| **Chữ phụ** | `dark:text-slate-400` | Xám sáng |
| **Viền** | `dark:border-slate-800` | Tối, tinh tế |
| **Nền hover** | `dark:hover:bg-slate-800/50` | Nhẹ nhàng |

**Quy tắc Dark Mode:** "Pure White → Deep Obsidian"
- Surface (nền trang) = **tối nhất** (`slate-900`)
- Containers xếp chồng lên → **sáng dần** (`slate-800` → `slate-700`)

---

## 3. TYPOGRAPHY

| Vai trò | Font | Tailwind Class |
|:--------|:-----|:---------------|
| Headlines (H1-H3) | Lexend (geometric) | `font-lexend font-black` |
| Body text | System UI / Inter | `font-sans font-medium` |

### Quy tắc chữ

| Loại | Class mẫu |
|:-----|:----------|
| **Heading lớn** | `text-2xl font-black text-slate-900 dark:text-white` |
| **Heading section** | `text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight` |
| **Body** | `text-sm font-medium text-slate-700 dark:text-slate-300` |
| **Caption/Label** | `text-xs font-medium text-slate-500 dark:text-slate-400` |
| **Micro text** | `text-[10px] font-medium text-slate-500` |
| **Tiny badge text** | `text-[8px] font-black uppercase tracking-widest text-slate-400` |
| **Price lớn** | `text-xl font-black text-primary` |
| **Giá gạch** | `text-xs text-slate-500 line-through` |

---

## 4. HAI QUY TẮC BẤT KHẢ XÂM PHẠM

### 🚫 Quy tắc "Không Viền" (No-Line Rule)
- **CẤM** dùng border 1px để phân tách section lớn.
- Thay bằng: **background color shift** hoặc **whitespace 24-32px**.
- **CẤM** dùng `<hr>`.
- **Ngoại lệ:** Viền mỏng `border-slate-100 dark:border-slate-800` cho phân cách nhỏ bên trong card (ví dụ: phân cách giá).
- Ghost border cho accessibility: `outline-variant` ở 40% opacity.

### ✨ Quy tắc "Kính & Gradient" (Glass & Gradient Rule)
- **Glassmorphism** (cho floating elements: nav bar, modal, tooltip):
  ```
  bg-white/80 dark:bg-slate-900/80 backdrop-blur-[20px]
  ```
- **CTA Gradient** (nút chính nổi bật):
  ```
  bg-gradient-to-br from-[#005bb2] to-[#0073de]
  ```
- **Text gradient khi hover** (hiệu ứng shine):
  ```css
  background: linear-gradient(90deg, #0ea5e9, #38bdf8, #0ea5e9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  ```

---

## 5. COMPONENT PATTERNS

### Card
```
bg-white dark:bg-slate-900 rounded-xl p-5 space-y-4
hover:shadow-xl transition-all duration-300 group cursor-pointer
```
> **KHÔNG** dùng border cho card. Phân biệt bằng shadow-sm hoặc tonal shift.
> Khi cần border rõ ràng (checkout, form): `border border-slate-200 dark:border-slate-800`

### Primary Button
```
bg-primary hover:bg-blue-700 text-white font-black py-3 px-4
rounded-none shadow-lg shadow-primary/20 active:scale-95
text-xs uppercase
```

### Secondary Button
```
bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700
hover:bg-slate-50 text-slate-900 dark:text-white font-bold
```

### Input (Custom `.modern-input`)
```
w-full px-5 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800
bg-white dark:bg-slate-950 text-slate-900 dark:text-white
focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500
transition-all placeholder:text-slate-400 font-medium text-sm
```

### Badge
```
bg-yellow-400 text-slate-900 text-xs font-bold px-2 py-1 rounded shadow-sm
```

### Separator (trong card)
```
<div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
```

### Sticky Sidebar
```
lg:col-span-4 lg:sticky lg:top-24
```

---

## 6. SPACING & LAYOUT

| Mục đích | Class |
|:---------|:------|
| Content max-width | `max-w-7xl mx-auto` |
| Page padding | `px-4 sm:px-6 lg:px-8` |
| Section vertical gap | `py-8 lg:py-12` |
| Card internal padding | `p-5` (nhỏ), `p-8` (lớn) |
| Card internal gap | `space-y-4` hoặc `space-y-5` |
| Grid gap | `gap-6` (cards), `gap-8` (sections) |
| Sidebar layout | `grid grid-cols-1 lg:grid-cols-12` → content `lg:col-span-8`, sidebar `lg:col-span-4` |
| Card grid | `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6` |

---

## 7. ANIMATION & MICRO-INTERACTIONS

| Hiệu ứng | Class/Code |
|:----------|:-----------|
| **Hover lift** | `hover:shadow-xl transition-all duration-300` |
| **Image zoom** | `group-hover:scale-105 transition-transform duration-500` |
| **Press feedback** | `active:scale-95 transition-all` |
| **Spinner** | `<Loader2 className="animate-spin size-4" />` |
| **Skeleton loading** | `<Skeleton className="h-4 w-32" />` |
| **Button corner morph** | 12px → 16px corner on hover, 200ms |
| **Mount/unmount** | Framer Motion `AnimatePresence` + `motion.div` |
| **Hover text shine** | CSS animation `shine 2s linear infinite` (đã có trong `index.css`) |
| **Fire glow (avatar)** | Class `.fire-ring` + `.fire-particle` (đã có trong `index.css`) |

---

## 8. ELEVATION & SHADOW

- **Ưu tiên tonal layering** (chênh lệch background) thay vì shadow nặng.
- **Shadow nhẹ** cho cards: `shadow-sm` → `shadow-xl` khi hover.
- **Ambient shadow** (floating elements): `32-64px blur, 4-8% opacity`, tinted blue-grey — **KHÔNG PHẢI** đen thuần.
- **Border radius chuẩn:**

| Phần tử | Radius |
|:--------|:-------|
| Card, Input | `rounded-xl` (12px) |
| Hero section | `rounded-2xl` (1.5rem) |
| Chip, Badge, Pill | `rounded-full` |
| CTA Button (checkout style) | `rounded-none` (sharp, professional) |
| Button mặc định | `rounded-lg` |

---

## 9. ICONS

- Thư viện chính: **Lucide React** (`lucide-react`)
- Icon size mặc định: `size={14}` đến `size={20}` (nhỏ gọn, không áp đảo text)
- **Material Symbols** (Google Icons): dùng cho một số icon đặc biệt, class `.material-symbols-outlined` đã được fix FOUC trong `index.css`

---

## 10. NGÔN NGỮ UI (TIẾNG VIỆT)

Giao diện LearnSphere dùng **Tiếng Việt** cho nội dung người dùng:
- "Đăng nhập", "Đăng ký", "Giỏ hàng", "Thanh toán ngay"
- "Giá niêm yết", "Ưu đãi áp dụng", "Phải trả"
- "Hoàn tiền 7 ngày", "Điều khoản thanh toán"
- Label nhỏ bằng tiếng Anh để tăng vibe premium: "Secure Checkout System", "BESTSELLER"

---

## 11. REFERENCE FILE — `src/index.css`

Toàn bộ design tokens được khai báo tại `src/index.css`:
- CSS custom properties dùng **oklch color space** (hiện đại, chính xác).
- Mapping vào Tailwind qua `@theme inline { ... }`.
- Dark mode trigger: class `.dark` trên `<html>`.
- Custom animations: `fire-glow`, `fire-rise`, `shine` (hover text gradient).
- Custom scrollbar classes: `.custom-scrollbar`, `.hide-scroll`.
- Custom input classes: `.modern-input`, `.modern-select`.
