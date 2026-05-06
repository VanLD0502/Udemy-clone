---
name: frontend-react-component
description: Creates or modifies React 19 components. Enforces TS strict mode, Tailwind v4 oklch, shadcn/ui patterns, Zustand, TanStack Query, and Lucid Curator design.
---

# Frontend React Component Skill

## When to Use
- Creating a new React component, page, or UI element
- Modifying existing components
- Adding forms, modals, dropdowns, or interactive elements
- Creating custom hooks or Zustand stores

## Component Template
```tsx
// 1. Type imports first (use feature or shared types)
import type { CourseDto } from '@/features/courses/types';

// 2. React/library imports
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

// 3. Props interface (if needed)
interface CourseCardProps {
  course: CourseDto;
  onEnroll?: (id: number) => void;
}

// 4. Named export, PascalCase
export function CourseCard({ course, onEnroll }: CourseCardProps) {
  return (/* JSX */);
}
```

## State Management Decision Table
| State Type | Tool | Location | Example |
|:-----------|:-----|:---------|:--------|
| Auth, Cart, Theme, Notifications | Zustand | `src/features/<feature>/store.ts` | `useAuthStore` |
| API data, cache | TanStack Query | `src/Query/*Queries.ts` | `useCourseQuery` |
| Local UI (open/close, temp input) | useState | Component-level | `const [open, setOpen] = useState(false)` |

## File Location Rules
| Type | Path Pattern |
|:-----|:-------------|
| Feature Pages | `src/features/<feature>/pages/<PageName>.tsx` |
| Feature Components | `src/features/<feature>/components/<ComponentName>.tsx` |
| Feature Hooks | `src/features/<feature>/hooks/use<Name>.ts` |
| Feature Service (API) | `src/features/<feature>/service.ts` |
| Feature Store (Zustand) | `src/features/<feature>/store.ts` |
| UI Primitives (shadcn) | `src/shared/components/ui/<name>.tsx` |
| Shared Components | `src/shared/components/<ComponentName>.tsx` |
| Shared Hooks | `src/shared/hooks/use<Name>.ts` |
| Global Query hooks | `src/Query/<entity>Queries.ts` |
| SignalR services | `src/services/<name>Service.ts` |

## Styling Rules
- Use oklch tokens from `src/index.css` — never hex if token exists
- Card pattern: `bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm`
- Hover effects: `hover:shadow-xl transition-all duration-300 group cursor-pointer`
- Press: `active:scale-95 transition-all`
- Dark mode: via `dark:` prefix. Surface = darkest, containers lighter as they stack

## Reference Files
- Feature component: `src/features/courses/components/CourseCard.tsx`
- Feature store: `src/features/auth/store.ts`
- Feature service: `src/features/auth/service.ts`
- UI primitive: `src/shared/components/ui/button.tsx`
