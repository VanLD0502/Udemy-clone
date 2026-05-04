---
name: frontend-react-component
description: >
  Creates or modifies React 19 components for the LearnSphere frontend.
  Enforces TypeScript strict mode, Tailwind CSS v4 oklch tokens, shadcn/ui
  patterns (Radix + CVA), Zustand for global state, TanStack Query for
  server state, and Lucid Curator design philosophy. Use for any React
  component, hook, store, or type creation task.
---

# Frontend React Component Skill

## When to Use
- Creating a new React component, page, or UI element
- Modifying existing components
- Adding forms, modals, dropdowns, or interactive elements
- Creating custom hooks or Zustand stores

## Component Template
```tsx
// 1. Type imports first
import type { CourseDto } from '@/types';

// 2. React/library imports
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// 3. Props interface (if needed)
interface CourseCardProps {
  course: CourseDto;
  onEnroll?: (id: string) => void;
}

// 4. Named export, PascalCase
export function CourseCard({ course, onEnroll }: CourseCardProps) {
  return (/* JSX */);
}
```

## State Management Decision Table
| State Type | Tool | Location | Example |
|:-----------|:-----|:---------|:--------|
| Auth, Cart, Theme, Notifications | Zustand | `src/stores/use*Store.ts` | `useAuthStore` |
| API data, cache | TanStack Query | `src/Query/*Queries.ts` | `useCourseQuery` |
| Local UI (open/close, temp input) | useState | Component-level | `const [open, setOpen] = useState(false)` |

## File Location Rules
| Type | Path Pattern |
|:-----|:-------------|
| Pages | `src/pages/<PageName>.tsx` |
| Shared components | `src/components/<Domain>/<ComponentName>.tsx` |
| UI primitives (shadcn) | `src/components/ui/<name>.tsx` |
| Hooks | `src/hooks/use<Name>.ts` |
| Stores | `src/stores/use<Name>Store.ts` |
| Types | `src/types/<entity>.ts` |
| API services | `src/api/<entity>Api.ts` |
| Query hooks | `src/Query/<entity>Queries.ts` |
| SignalR services | `src/services/<name>Service.ts` |

## Styling Rules
- Use oklch tokens from `src/index.css` — never hex if token exists
- Card pattern: `bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm`
- Hover effects: `hover:shadow-xl transition-all duration-300 group cursor-pointer`
- Press: `active:scale-95 transition-all`
- Dark mode: via `dark:` prefix. Surface = darkest, containers lighter as they stack

## Reference Files
- Component example: `src/components/Landing/CourseCard.tsx`
- Store example: `src/stores/useCartStore.ts`
- Query example: `src/Query/`
- CVA example: `src/components/ui/button.tsx`
