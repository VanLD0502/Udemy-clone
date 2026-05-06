---
name: Academic Insight
colors:
  surface: '#f9f9ff'
  surface-dim: '#d0daf0'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d9e3f9'
  on-surface: '#121c2c'
  on-surface-variant: '#414754'
  inverse-surface: '#273141'
  inverse-on-surface: '#ebf1ff'
  outline: '#717785'
  outline-variant: '#c1c6d6'
  surface-tint: '#005db6'
  primary: '#005bb2'
  on-primary: '#ffffff'
  primary-container: '#0073de'
  on-primary-container: '#fefcff'
  inverse-primary: '#a9c7ff'
  secondary: '#585f66'
  on-secondary: '#ffffff'
  secondary-container: '#dce3eb'
  on-secondary-container: '#5e656c'
  tertiary: '#984200'
  on-tertiary: '#ffffff'
  tertiary-container: '#bf5500'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#a9c7ff'
  on-primary-fixed: '#001b3d'
  on-primary-fixed-variant: '#00468b'
  secondary-fixed: '#dce3eb'
  secondary-fixed-dim: '#c0c7cf'
  on-secondary-fixed: '#151c22'
  on-secondary-fixed-variant: '#40484e'
  tertiary-fixed: '#ffdbca'
  tertiary-fixed-dim: '#ffb68f'
  on-tertiary-fixed: '#331200'
  on-tertiary-fixed-variant: '#773200'
  background: '#f9f9ff'
  on-background: '#121c2c'
  surface-variant: '#d9e3f9'
typography:
  h1:
    fontFamily: Lexend
    fontSize: 40px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h2:
    fontFamily: Lexend
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.25'
  h3:
    fontFamily: Lexend
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 64px
  container-max: 1120px
  gutter: 24px
---

## Brand & Style
The design system is rooted in the "Modern Editorial" aesthetic, tailored specifically for the rigors of e-learning and academic inquiry. It balances the clarity of a scientific journal with the fluid usability of a premium SaaS product. The personality is authoritative yet accessible, using vast negative space to reduce cognitive load during complex Q&A sessions. By prioritizing a structured, organized layout, the UI evokes feelings of focus, clarity, and intellectual growth. The aesthetic avoids unnecessary flourishes, relying on precise typography and a disciplined color palette to guide the learner's journey.

## Colors
The palette is centered on a high-energy primary blue that signals action and intelligence. Backgrounds alternate between pure white for primary content areas and a very pale blue for secondary sections or metadata containers to create a subtle visual hierarchy. Text is rendered in a deep dark slate, providing optimal contrast for long-form reading without the harshness of pure black. Semantic colors should be used sparingly, ensuring the primary blue remains the dominant signal for interactive elements and progress.

## Typography
This design system employs a dual-font strategy to differentiate between structure and content. **Lexend** is utilized for all headings; its expanded character width and geometric clarity provide an "academic-modern" feel that is highly legible. **Inter** serves as the workhorse for body text and UI labels, chosen for its neutral, systematic qualities and exceptional performance at small sizes. Line heights are intentionally generous (1.6 for body) to facilitate an editorial reading experience, ensuring that dense educational explanations remain approachable.

## Layout & Spacing
The layout follows a disciplined fixed-grid model centered on a 1120px container to keep line lengths optimal for reading. A spacious rhythm is maintained through a 4px baseline shift, using larger 40px (lg) and 64px (xl) increments to separate major question-and-answer blocks. Vertical spacing is prioritized over density to emphasize the "Editorial" nature of the system, allowing each piece of information to breathe.

## Elevation & Depth
Depth is achieved through **tonal layers** and **low-contrast outlines** rather than traditional shadows. Content cards sit on the pale blue background using a white fill and a subtle 1px border colored in a slightly darker shade of the background blue. This creates a "flat-stack" effect that feels modern and organized. When a shadow is necessary for a floating element (like a dropdown), it must be an ultra-diffused, low-opacity blue tint (#0d7ff2 at 8% opacity) to maintain the clean, academic aesthetic.

## Shapes
A consistent 12px (0.75rem) corner radius is applied to all primary containers, buttons, and input fields. This moderate roundedness softens the professional tone, making the learning environment feel more inviting and less institutional. Interactive elements like "tags" or "chips" may utilize a fully rounded (pill) shape to distinguish them from structural content cards.

## Components
- **Buttons:** Primary buttons use a solid #0d7ff2 fill with white Inter Medium text. Secondary buttons use a transparent background with a 1px primary blue border.
- **Cards:** Q&A threads are housed in white cards with 12px corners and a 1px soft blue border. Internal padding should be a minimum of 32px to maintain the editorial feel.
- **Input Fields:** Search and reply boxes feature a white background, 12px corners, and a pale blue stroke that thickens and turns primary blue on focus.
- **Chips:** Used for "Subject Tags" or "Difficulty Levels." These use a pale blue background with dark slate text in the `label-caps` style.
- **Author Block:** A specialized component for teacher/student profiles featuring a small circular avatar, name in Lexend (14px), and timestamp in Inter.
- **Highlight Box:** For "Accepted Answers" or "Key Concepts," use a very pale blue background with a thicker 4px left-border in primary blue to draw the eye without breaking the grid.