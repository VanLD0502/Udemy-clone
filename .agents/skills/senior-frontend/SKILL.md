---
name: senior-frontend
description: Senior Frontend Engineer skill cho LearnSphere. Bao gồm toàn bộ quy tắc kiến trúc, cấu trúc thư mục, coding patterns (React 19, TypeScript 5.9, Vite 7, Tailwind v4 oklch, Zustand, TanStack Query, shadcn/ui), và chuẩn thẩm mỹ "Lucid Curator".
---

# Senior Frontend Engineer — LearnSphere Standard

## Khi nào dùng Skill này?
- Tạo mới hoặc chỉnh sửa bất kỳ component, page, hook, store, service nào ở Frontend.
- Cần hiểu kiến trúc tổng thể hoặc quy ước đặt tên/thư mục.
- Cần áp dụng đúng Design System khi code giao diện.
- Review code Frontend.

---

## 1. TECH STACK

| Công nghệ | Phiên bản | Vai trò |
|:-----------|:----------|:--------|
| React | 19 | UI Library |
| TypeScript | 5.9 (strict) | Ngôn ngữ |
| Vite | 7 | Build tool & Dev server |
| Tailwind CSS | v4 (oklch tokens) | Styling |
| shadcn/ui | Latest | UI Primitives (Button, Dialog, Card...) |
| Zustand | Latest | Client State (Auth, Cart, Theme) |
| TanStack Query | Latest | Server State (API data, cache) |
| React Router | v6 (createBrowserRouter) | Routing |
| Axios | Latest | HTTP Client |
| Sonner | Latest | Toast notifications |
| Lucide React | Latest | Icons |
| Framer Motion | Latest | Animations (mount/unmount) |

---

## 2. CẤU TRÚC THƯ MỤC

```
src/
├── App.tsx                          # Router config (createBrowserRouter)
├── main.tsx                         # Entry point (React.createRoot)
├── index.css                        # Design tokens (oklch), Tailwind config, custom classes
│
├── features/                        # Feature-based modules (tính năng)
│   ├── auth/                        # Mỗi feature là một thư mục riêng
│   │   ├── pages/                   # Route-level components
│   │   │   └── LoginPage.tsx
│   │   ├── components/              # Feature-scoped components
│   │   │   └── LoginForm.tsx
│   │   ├── hooks/                   # Feature-scoped custom hooks
│   │   │   └── useLogin.ts
│   │   ├── store.ts                 # Zustand store (nếu cần client state)
│   │   ├── service.ts               # API calls (dùng axios instance)
│   │   └── index.ts                 # Barrel export
│   ├── cart/
│   ├── courses/
│   ├── course-editor/
│   ├── instructor/
│   ├── admin/
│   ├── landing/
│   ├── search/
│   ├── quiz/
│   ├── exam/
│   ├── my-learning/
│   ├── notifications/
│   ├── discussions/
│   ├── user/
│   └── workspace/
│
├── shared/                          # Code dùng chung xuyên suốt app
│   ├── components/
│   │   ├── ui/                      # shadcn/ui primitives (button, card, dialog...)
│   │   ├── layouts/                 # Header, Footer, Sidebar, SearchSystem...
│   │   ├── utils/                   # Shared utility components
│   │   ├── StatusBadge.tsx          # Shared visual components
│   │   └── CustomPagination.tsx
│   ├── hooks/                       # use-debounce, use-mobile...
│   ├── lib/
│   │   ├── axios.ts                 # Axios instance (baseURL, interceptors, refresh token)
│   │   ├── utils.ts                 # cn() helper, formatters
│   │   └── mediaUtils.ts           # Media helpers
│   ├── contexts/                    # React Context (nếu cần)
│   └── types/                       # Shared TypeScript interfaces
│
├── stores/                          # Legacy Zustand stores (đang migrate vào features/)
├── services/                        # Legacy services (SignalR, global services)
├── types/                           # Global shared types (barrel export)
│   ├── index.ts                     # Re-export everything
│   ├── course.tsx
│   ├── cart.ts
│   └── ...
├── Query/                           # TanStack Query hooks (global)
│   └── LandingPageQuery.tsx
└── contexts/                        # Global contexts
```

---

## 3. FILE PLACEMENT RULES (Bắt buộc)

| Loại file | Đường dẫn | Ví dụ |
|:----------|:----------|:------|
| Feature Page | `src/features/<feature>/pages/<Page>.tsx` | `features/cart/pages/CartPage.tsx` |
| Feature Component | `src/features/<feature>/components/<Component>.tsx` | `features/cart/components/CheckoutSummary.tsx` |
| Feature Hook | `src/features/<feature>/hooks/use<Name>.ts` | `features/courses/hooks/useCourseDetail.ts` |
| Feature Store (Zustand) | `src/features/<feature>/store.ts` | `features/auth/store.ts` |
| Feature Service (API) | `src/features/<feature>/service.ts` | `features/courses/service.ts` |
| Feature Barrel Export | `src/features/<feature>/index.ts` | `export { CartPage } from './pages/CartPage'` |
| UI Primitives (shadcn) | `src/shared/components/ui/<name>.tsx` | `shared/components/ui/button.tsx` |
| Layout Components | `src/shared/components/layouts/<Name>.tsx` | `shared/components/layouts/Header.tsx` |
| Shared Utility Hooks | `src/shared/hooks/use<Name>.ts` | `shared/hooks/use-debounce.ts` |
| Global Types | `src/types/<domain>.ts` + `src/types/index.ts` | `types/course.tsx` |
| Global Query Hooks | `src/Query/<Entity>Queries.ts` | `Query/LandingPageQuery.tsx` |
| SignalR Services | `src/services/<name>Service.ts` | `services/notificationService.ts` |

---

## 4. COMPONENT TEMPLATE (Code mẫu chuẩn)

```tsx
// 1. Type imports FIRST
import type { CourseDto } from '@/types/course';

// 2. React / library imports
import { useState, useCallback } from 'react';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { Loader2 } from 'lucide-react';

// 3. Props interface
interface CourseCardProps {
  course: CourseDto;
  onEnroll?: (id: number) => void;
  className?: string;
}

// 4. Named export, PascalCase
export function CourseCard({ course, onEnroll, className }: CourseCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleEnroll = useCallback(async () => {
    setIsLoading(true);
    try {
      await onEnroll?.(course.id);
    } finally {
      setIsLoading(false);
    }
  }, [course.id, onEnroll]);

  return (
    <div className={cn(
      "bg-white dark:bg-slate-900 rounded-xl p-5 space-y-4",
      "hover:shadow-xl transition-all duration-300 group cursor-pointer",
      className
    )}>
      {/* Content */}
      <h3 className="text-sm font-black text-slate-900 dark:text-white">{course.title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">{course.description}</p>
      <Button onClick={handleEnroll} disabled={isLoading}>
        {isLoading ? <Loader2 className="animate-spin size-4" /> : 'Enroll'}
      </Button>
    </div>
  );
}
```

---

## 5. STATE MANAGEMENT

### Bảng quyết định chọn State

| Loại State | Công cụ | Vị trí | Ví dụ |
|:-----------|:--------|:-------|:------|
| Auth, Cart, Theme, Notifications | **Zustand** | `features/<feature>/store.ts` | `useAuthStore`, `useCartStore` |
| API data, server cache | **TanStack Query** | `src/Query/` hoặc inline `useQuery` | `useCourseQuery` |
| Local UI (open/close, input tạm) | **useState** | Component-level | `const [open, setOpen] = useState(false)` |
| Form complex | **Zustand** (nếu multi-step) | `stores/useFormStore.tsx` | `useFormStore` |
| Cross-feature shared | **Zustand** | `stores/use<Name>Store.tsx` | `useGeneralStore` |

### Zustand Store Template

```ts
/**
 * <Feature> feature — Zustand store.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';  // Chỉ khi cần persist
import api from '@/shared/lib/axios';
import { toast } from 'sonner';

interface FeatureState {
  items: Item[];
  isLoading: boolean;
  // Actions
  fetchItems: () => Promise<void>;
}

export const useFeatureStore = create<FeatureState>((set, get) => ({
  items: [],
  isLoading: false,
  
  fetchItems: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get<Item[]>('/api/items');
      set({ items: data });
    } catch (error) {
      toast.error('Failed to load items');
    } finally {
      set({ isLoading: false });
    }
  },
}));
```

### Service Template (API calls)

```ts
/**
 * <Feature> feature — API service.
 */
import api from '@/shared/lib/axios';

export const featureService = {
  getAll: async () => {
    const { data } = await api.get('/api/items');
    return data;
  },
  create: async (payload: CreateItemDto) => {
    const { data } = await api.post('/api/items', payload);
    return data;
  },
};
```

---

## 6. PAGE TEMPLATE

```tsx
import { useParams } from 'react-router-dom';
import { useEffect } from 'react';

export default function FeatureDetailPage() {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero content */}
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Content: 8/12 */}
          <div className="lg:col-span-8 space-y-8">
            {/* Main content */}
          </div>
          {/* Sidebar: 4/12 */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Sidebar content */}
          </aside>
        </div>
      </main>
    </div>
  );
}
```

---

## 7. ROUTING

- Tất cả route được đăng ký tại `src/App.tsx` dùng `createBrowserRouter`.
- Route cần đăng nhập: bọc trong `<ProtectedRoute>`.
- Route cần quyền: bọc trong `<PermissionProtectedRoute requiredPermission="..." />`.
- Route cần role: bọc trong `<RoleProtectedRoute>`.

---

## 8. API CLIENT (Axios Instance)

- File: `src/shared/lib/axios.ts`
- BaseURL: `import.meta.env.VITE_API_BASE_URL` (default `http://localhost:5000/api`)
- `withCredentials: true` (cookies cho refresh token)
- Request interceptor: tự gắn `Authorization: Bearer <token>` từ `useAuthStore`.
- Response interceptor: tự động refresh token khi nhận 401.

---

## 9. QUY TẮC IMPORT

```tsx
// ✅ ĐÚNG: Dùng alias @/
import api from '@/shared/lib/axios';
import { useAuthStore } from '@/features/auth/store';
import type { Course } from '@/types/course';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

// ❌ SAI: Relative path dài
import api from '../../../shared/lib/axios';

// ✅ ĐÚNG: Type imports dùng `import type`
import type { CartItemResponse } from '@/types/cart';
```

---

## 10. UI COMPONENTS CÓ SẴN (shadcn/ui)

Danh sách primitives đã cài tại `src/shared/components/ui/`:

| Component | File | Dùng cho |
|:----------|:-----|:---------|
| Avatar | `avatar.tsx` | User avatars |
| Badge | `badge.tsx` | Status labels |
| Button | `button.tsx` | Actions, CTAs |
| Card | `card.tsx` | Content containers |
| Carousel | `carousel.tsx` | Slideshows |
| Confirm Dialog | `confirm-dialog.tsx` | Destructive confirmations |
| Dialog | `dialog.tsx` | Modals |
| Dropdown Menu | `dropdown-menu.tsx` | Context menus |
| Field | `field.tsx` | Form field wrapper |
| Input | `input.tsx` | Text inputs |
| Label | `label.tsx` | Form labels |
| Pagination | `pagination.tsx` | Page navigation |
| Scroll Area | `scroll-area.tsx` | Custom scrollbars |
| Select | `select.tsx` | Dropdowns |
| Separator | `separator.tsx` | Visual dividers |
| Sheet | `sheet.tsx` | Slide-over panels |
| Sidebar | `sidebar.tsx` | App sidebar |
| Skeleton | `skeleton.tsx` | Loading placeholders |
| Sonner (Toast) | `sonner.tsx` | Notifications |
| Tabs | `tabs.tsx` | Tab navigation |
| Textarea | `textarea.tsx` | Multi-line input |
| Tooltip | `tooltip.tsx` | Hover info |

### Custom Shared Components

| Component | File | Dùng cho |
|:----------|:-----|:---------|
| StatusBadge | `StatusBadge.tsx` | Course/Exam status |
| CustomPagination | `CustomPagination.tsx` | API pagination |
| RuleTooltip | `RuleTooltip.tsx` | Validation tooltips |
| ReviewFeedbackDisplay | `ReviewFeedbackDisplay.tsx` | Admin review |
| SearchSystem | `layouts/SearchSystem.tsx` | Global search |

### Custom CSS Classes (từ `index.css`)

| Class | Mô tả |
|:------|:------|
| `.modern-input` | Input đẹp: rounded-xl, focus ring indigo, dark mode |
| `.modern-select` | Select đẹp: rounded-xl, focus ring indigo, dark mode |
| `.custom-scrollbar` | Scrollbar mỏng 6px, rounded |
| `.hide-scroll` | Ẩn scrollbar hoàn toàn |
| `.fire-ring` | Hiệu ứng hào quang lửa (avatar) |

---

## 11. ERROR HANDLING PATTERN

```tsx
// Trong Store/Service
try {
  const { data } = await api.post('/api/action', payload);
  toast.success('Thành công!');
} catch (error: any) {
  // Backend trả message string
  toast.error(error.response?.data || 'Có lỗi xảy ra');
  // Hoặc Backend trả validation errors (dictionary)
  const errors = error.response?.data?.errors;
  if (errors) {
    Object.values(errors).flat().forEach((msg) => toast.error(msg as string));
  }
}
```

---

## 12. RESPONSIVE DESIGN

| Breakpoint | Width | Sử dụng |
|:-----------|:------|:--------|
| Default | 0px+ | Mobile-first base |
| `sm:` | 640px+ | Small tablets |
| `md:` | 768px+ | Tablets |
| `lg:` | 1024px+ | Desktop |
| `xl:` | 1280px+ | Wide desktop |

- Content max-width: `max-w-7xl mx-auto`
- Page padding: `px-4 sm:px-6 lg:px-8`
- Section gaps: `py-8 lg:py-12`
- Card grids: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`

---

## 13. CHECKLIST TRƯỚC KHI CODE

- [ ] Xác định file thuộc feature nào → đặt đúng thư mục.
- [ ] Import dùng alias `@/` — không dùng relative path dài.
- [ ] Type imports dùng `import type`.
- [ ] Dùng `cn()` khi cần conditional classes.
- [ ] Dark mode: thêm `dark:` prefix cho mọi màu sắc.
- [ ] Responsive: bắt đầu từ mobile-first.
- [ ] Loading state: dùng `Skeleton` hoặc `Loader2` spinner.
- [ ] Error state: dùng `toast.error()` từ Sonner.
- [ ] TypeScript strict: không dùng `any` (trừ error catch).
- [ ] Tuân thủ Design System "Lucid Curator" (xem skill `learnsphere-design`).
