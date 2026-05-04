---
name: stitch-ui-design
description: >
  Uses the Stitch MCP (Google Agent Builder) to generate, edit, or
  manage UI screen designs for the LearnSphere project. Contains
  project configuration, prompt templates, screen inventory, and
  design system settings for Stitch. Use when generating UI mockups,
  creating screen variants, or applying the design system via Stitch tools.
---

# Stitch MCP UI Design Skill

## When to Use
- Generating new UI screen mockups via Stitch
- Editing existing Stitch screens
- Creating design variants for A/B comparison
- Applying or updating the LearnSphere design system in Stitch

## Stitch Project Configuration
```
Project ID:    13406724232314392998
Color Mode:    LIGHT
Font:          LEXEND
Roundness:     ROUND_EIGHT (8px)
Custom Color:  #0d7ff2
Saturation:    2
```

## Prompt Template (Screen Generation)
```
Design [SCREEN NAME] for "LearnSphere" E-learning platform.
Layout: [description of layout and content].
Device: Desktop (1280px).
Style: Light mode, white background, cards with light grey border
(border-slate-200), rounded 8-12px corners. Primary Blue (#0d7ff2).
Lexend font for headings, Inter for body. Soft ambient shadows.
Lucide-style line icons. Generous whitespace and editorial spacing.
Include realistic sample data with actual course names and descriptions.
```

## Screen Inventory
| Screen | Screen ID |
|:-------|:----------|
| Course Search and Filters | `f86309a52e0643448baa2429f7717465` |
| Course Details and Enrollment | `e8d383f5826a403dacfc54bef455177d` |
| Landing (Banner) | `0bde2164341b48b69725a885ab3fe569` |
| Course Player - Overview | `d000084214f944b19ef34863747c0e0f` |
| Course Player - Q&A | `16cd49d4c9194a6c856d0fc7e6bb243a` |
| Course Player - Ratings | `bd6e11565a3845ccbf65e3fac7b732a5` |
| Cart | `b232d16fddd2415981ad6e06dff1ee90` |
| Checkout | `517558e0f3bb4fdf908fa2dcd1b0a0a8` |
| Profile | `7f6b6d145120464281533bfdad1e4e26` |
| Instructor Dashboard | `b51e1b3db4cb445dbee933f7dd736eff` |

## Stitch Tool Usage
1. **New screen:** `generate_screen_from_text` with prompt template above
2. **Edit screen:** `edit_screens` with screen IDs from inventory
3. **Variants:** `generate_variants` to explore design alternatives
4. **Design system:** `create_design_system` / `apply_design_system`
