---
name: frontend-page-layout
description: >
  Creates new pages or modifies page-level layouts for the LearnSphere 
  React frontend. Covers page structure, routing integration, responsive
  design, Lucid Curator editorial spacing, and layout composition patterns.
  Use when creating a new route/page or redesigning page structure.
---

# Frontend Page Layout Skill

## When to Use
- Creating a new page (route-level component)
- Redesigning page layout or grid structure
- Making pages responsive across breakpoints
- Adding page-level loading states or error boundaries

## Page Structure Template
```tsx
import type { FC } from 'react';
import { useParams } from 'react-router-dom';

// Page component — lives in src/pages/
export default function CourseDetailPage() {
  const { courseId } = useParams();
  
  return (
    <div className="min-h-screen bg-background">
      {/* Hero/Header Section */}
      <section className="bg-slate-900 text-white py-12 lg:py-16">
        {/* ... */}
      </section>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Content: 2/3 */}
          <div className="lg:col-span-2 space-y-8">
            {/* ... */}
          </div>
          {/* Sidebar: 1/3 */}
          <aside className="space-y-6">
            {/* ... */}
          </aside>
        </div>
      </main>
    </div>
  );
}
```

## Lucid Curator Spacing
- **Embrace whitespace** — if content feels empty, add MORE whitespace, not more components
- Page padding: `px-4 sm:px-6 lg:px-8`
- Section gaps: `py-8 lg:py-12` between major sections
- Card internal padding: minimum 32px (`p-8`)
- Content max-width: `max-w-7xl mx-auto`

## Responsive Breakpoints
| Breakpoint | Width | Usage |
|:-----------|:------|:------|
| Default | 0px+ | Mobile-first base styles |
| `sm:` | 640px+ | Small tablets |
| `md:` | 768px+ | Tablets |
| `lg:` | 1024px+ | Desktop |
| `xl:` | 1280px+ | Wide desktop |

## Layout Patterns
- **Full-width hero + contained content:** Hero spans full width, content in `max-w-7xl`
- **Sidebar layout:** `grid-cols-1 lg:grid-cols-3` (content 2/3, sidebar 1/3)
- **Card grid:** `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`
- **No dividers (`<hr>`):** Use 24-32px whitespace or background color shift for separation

## Routing
- Pages registered in `src/App.tsx` via React Router
- Protected routes: wrap with `<ProtectedRoute>`, `<RoleProtectedRoute>`, or `<PermissionProtectedRoute>`
