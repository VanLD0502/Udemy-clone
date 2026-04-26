# Design System Strategy: The Lucid Curator

## 1. Overview & Creative North Star
**Creative North Star: "The Lucid Curator"**

This design system is built to transcend the "app-like" feel of generic SaaS platforms, moving instead toward a high-end **Editorial** experience. We treat the screen as a digital canvas, not a grid of boxes. By prioritizing "The Lucid Curator" philosophy, we use aggressive whitespace to frame content, making every element feel intentional, rare, and premium.

The system breaks the "template" look through:
*   **Intentional Asymmetry:** Using generous, uneven margins to guide the eye.
*   **Typography Tension:** The juxtaposition of the geometric, high-character *Lexend* against the neutral, Swiss-style precision of *Inter*.
*   **Atmospheric Depth:** Replacing harsh lines with tonal shifts and soft environmental lighting.

---

## 2. Colors & Surface Philosophy
The palette is rooted in a "Pure White" ethos, using the primary **Bright Blue (#0d7ff2 / `primary`)** as a surgical strike—used only for key actions and brand moments.

### The "No-Line" Rule
Standard 1px borders are strictly prohibited for defining sections. Boundaries must be established through **Background Color Shifts**. To separate content, move from `surface` (#f6fafe) to `surface-container-low` (#f0f4f8). This creates a sophisticated, seamless transition that feels like a physical page.

### Surface Hierarchy & Nesting
Treat the UI as a series of stacked sheets of fine paper.
1.  **Base:** `surface` (The desk).
2.  **Section:** `surface-container-low` (The document folder).
3.  **Element:** `surface-container-lowest` (The card or white paper).

### The "Glass & Gradient" Rule
To avoid a flat, "out-of-the-box" appearance:
*   **Glassmorphism:** For floating navigation or modals, use `surface` at 80% opacity with a `20px` backdrop-blur. This allows the blue accent colors to "bleed" through the interface, creating life and movement.
*   **Signature Textures:** Main CTAs should use a subtle linear gradient from `primary` (#005bb2) to `primary_container` (#0073de) at a 135-degree angle. This provides a "jewel" effect that flat color cannot replicate.

---

## 3. Typography
Typography is our primary tool for brand authority.

*   **Lexend (Headlines):** Used for all `display`, `headline`, and `title-lg` roles. Its wide apertures and geometric forms provide a modern, friendly, yet professional editorial voice.
*   **Inter (Body & Labels):** Used for `title-md` down to `label-sm`. Inter provides the "utility" and "data-density" required for professional applications without distracting from the headlines.

**Editorial Tip:** Create "Visual Tension" by pairing a `display-lg` headline with a `body-md` caption. The vast difference in scale is a hallmark of high-end magazine design.

---

## 4. Elevation & Depth
In this system, depth is "baked-in" rather than "glued-on."

### The Layering Principle
Do not use shadows to create hierarchy. Use **Tonal Layering**. 
*   A `surface-container-lowest` card sitting on a `surface-container-low` section creates a natural, soft lift that is easier on the eyes than a drop shadow.

### Ambient Shadows
When an element must "float" (e.g., a dropdown or modal):
*   **Blur:** 32px to 64px.
*   **Opacity:** 4% – 8%.
*   **Color:** Use a tinted version of `on-surface` (a deep blue-grey) rather than pure black. This mimics natural light reflecting off the blue-tinted surfaces.

### The "Ghost Border" Fallback
The user requested a light grey border (`#f1f5f9`). In this system, this is a **"Ghost Border."** It should only be used when `surface` and `surface-container` tiers do not provide enough contrast for accessibility. Use the `outline-variant` token at 40% opacity. **Never use a 100% opaque border for layout containers.**

---

## 5. Components

### Buttons
*   **Primary:** 12px (`md`) corner radius. Gradient fill. White text. No border.
*   **Secondary:** `surface-container-highest` background with `on-surface` text.
*   **Tertiary:** Transparent background, `primary` text. No container.
*   **Interaction:** On hover, the 12px corner should subtly expand to 16px (`lg`) via a smooth 200ms transition to create a "magnetic" feel.

### Cards & Lists
*   **No Dividers:** Prohibit the use of horizontal rules (`<hr>`). 
*   **Separation:** Use 24px or 32px of vertical whitespace. If separation is visually required, use a `surface-container` background shift for alternating rows.
*   **Rounding:** Strictly 12px (`DEFAULT`) for standard cards; use `xl` (1.5rem) for hero sections to emphasize "Editorial" softness.

### Input Fields
*   **Style:** Minimalist. No bottom line. Use a `surface-container-low` fill with a `Ghost Border`.
*   **Focus State:** The border transitions to `primary` (#0d7ff2) and gains a subtle 4px "glow" (a shadow with 0 offset and 20% opacity of the primary color).

### Dark Mode Strategy
The system shifts from "Pure White" to a "Deep Obsidian." 
*   The `surface` becomes the darkest tone. 
*   The `surface-container` tiers gradually become *lighter* (more grey/blue) as they stack "up" toward the user. 
*   Maintain the Bright Blue primary, but increase its luminance slightly for better contrast against dark backgrounds.

---

## 6. Do's and Don'ts

### Do:
*   **Embrace the Void:** If a section feels empty, add *more* whitespace, not more components.
*   **Use Tonal Shifts:** Rely on the `surface-container` scale for all containment needs.
*   **Align to the Type:** Ensure all components align with the baseline of the `Inter` body text for a structured, professional look.

### Don't:
*   **Don't Use 1px Borders:** Unless it is a "Ghost Border" for a specific input or accessibility requirement.
*   **Don't Use Pure Black Shadows:** They "muddy" the editorial clean-look.
*   **Don't Mix Corner Radii:** Keep the 12px (`md`) standard throughout to maintain the "Modern & Clean" promise. Only use `full` for chips/pills.

---
*Document end.*