---
name: ui-design-system
description: >
  Applies the Lucid Curator design philosophy when creating or reviewing
  UI elements for LearnSphere. Covers oklch color system, Lexend + Inter
  typography, No-Line Rule, Glass and Gradient Rule, dark mode conventions,
  animation patterns, elevation, and visual hierarchy. Use for any
  design-related task, CSS styling, or visual consistency review.
---

# UI Design System — The Lucid Curator

## When to Use
- Designing or styling UI elements
- Reviewing visual consistency
- Implementing dark mode for components
- Adding animations or micro-interactions
- Creating responsive designs
- Choosing colors, fonts, spacing

## Design Philosophy
- Screen as **digital canvas**, not grid of boxes
- **Intentional asymmetry** + generous uneven margins
- **Typography tension:** Lexend (geometric headlines) vs Inter (Swiss-style body)
- **Atmospheric depth:** Tonal shifts, not harsh lines

## The Two Cardinal Rules

### No-Line Rule
- 1px borders are **PROHIBITED** for section separation
- Use **background color shifts**: `surface` → `surface-container-low` → `surface-container-lowest`
- Ghost Border (`outline-variant` at 40% opacity) only for accessibility
- No `<hr>` dividers — use 24-32px whitespace or bg shift

### Glass & Gradient Rule
- **Glassmorphism** (floating nav/modals): `surface` at 80% opacity + `backdrop-blur-[20px]`
- **CTA Gradient:** Linear gradient `#005bb2` → `#0073de` at 135° ("jewel" effect)

## Color Tokens (oklch in src/index.css)
| Usage | Light | Dark |
|:------|:------|:-----|
| Primary brand | `--primary` (blue #0d7ff2) | Same |
| Page background | `bg-white` | `dark:bg-slate-900` |
| Card background | `bg-white` | `dark:bg-slate-800` |
| Card border | `border-slate-200` | `dark:border-slate-700` |
| Primary text | `text-slate-900` | `dark:text-white` |
| Secondary text | `text-slate-500` | `dark:text-slate-400` |
| Hover background | `hover:bg-slate-50` | `dark:hover:bg-slate-800/50` |

**Dark mode strategy:** "Pure White → Deep Obsidian." Surface = darkest, containers get LIGHTER as they stack up.

## Component Quick Reference
- **Card:** `bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all duration-300`
- **Primary Button:** `bg-primary hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-primary/20 active:scale-95`
- **Secondary Button:** `bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 text-slate-900 dark:text-white`
- **Input:** `w-full px-5 py-3.5 rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500`
- **Badge:** `bg-yellow-400 text-slate-900 text-xs font-bold px-2 py-1 rounded shadow-sm`

## Animation Patterns
- **Hover lift:** `hover:shadow-xl transition-all duration-300`
- **Image zoom:** `group-hover:scale-105 transition-transform duration-500`
- **Press feedback:** `active:scale-95 transition-all`
- **Button corner morph:** 12px → 16px corner on hover (200ms)
- **Mount/unmount:** Framer Motion (`AnimatePresence`, `motion.div`)

## Elevation
- **Tonal layering** over shadows (preferred)
- **Ambient shadows** (floating elements): 32-64px blur, 4-8% opacity, tinted blue-grey (NOT pure black)
- Standard radius: `rounded-xl` (12px). Hero sections: 1.5rem. Chips/pills: `rounded-full`
