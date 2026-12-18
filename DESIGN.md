# DESIGN.md — Visual & UI/UX Specification

## 1. Brand Personality & Direction
- **Brand Name**: فرحتي (FAR7TY)
- **Target Audience**: Egyptian & Arab engaged couples and wedding guests
- **Design Keywords (3)**: Warm, Celebratory, Effortless
- **Layout Direction**: Arabic `RTL` (`dir="rtl"`) primary, with clean bidirectional handling for English names/dates and optional `LTR` support.

## 2. Color System
### A. Platform Brand Palette (Landing `/`, Studio `/studio`, Dashboard, Admin)
| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Primary Plum | `--plum` | `#3b1230` | Primary buttons, dark sections, hero phone frame |
| Plum Hover / Deep | `--plum2` | `#571c46` | Hover states, gradients |
| Accent Rose | `--rose` | `#b0526b` | Badges, highlights, secondary accents |
| Accent Gold | `--gold` | `#c99a5c` | Step badges, borders, premium CTAs |
| Gold Light | `--gold2` | `#e7c48a` | Gold gradient highlights |
| Canvas Ivory | `--ivory` | `#fbf6ee` | Main page background |
| Surface Cream | `--cream` | `#f5ead9` | Alternate section backgrounds |
| Text Ink | `--ink` | `#2c1a24` | Primary headings & body text |
| Text Muted | `--muted` | `#7a6470` | Secondary text, helper labels |

### B. Invitation Preset Themes (`src/themes/themes.ts`)
Supports preset themes (`royal-gold`, `floral-classic`, `modern-minimal`, `islamic-ornament`, `boho-terracotta`, `midnight-romance`) plus custom color overrides from `/studio`. Every theme must maintain WCAG AA contrast (`>= 4.5:1`) for body text and button labels.

## 3. Typography
- **Arabic Body / UI**: `Cairo`, `Tajawal`
- **Arabic Display / Couple Names**: `Amiri`, `Aref Ruqaa`
- **English Display / Body**: `Great Vibes` (script), `Playfair Display`, `Inter`
- **Scale**: Body minimum `16px` (`1rem`), helper/captions minimum `14px` (`0.875rem`).

## 4. Layout, Grid & Spacing
- **Spatial Grid**: `8pt` rhythm (`8px` / `16px` / `24px` / `32px` / `48px` / `64px`).
- **Mobile-First Breakpoint**: `375px` / `390px` with zero horizontal scroll (`scrollWidth <= innerWidth`).
- **Mobile Navigation**: Include an accessible mobile menu/drawer on `<= 760px` so all navbar links remain reachable on phones.
- **Touch Targets**: Minimum `44x44px` on all buttons, step pills, and form controls.

## 5. Component & Accessibility Rules
- **Modals & Lightbox**: Render via React Portal (`document.body`) or top-level fixed container outside transformed ancestors so overlays always center in the viewport; support `Escape` key dismissal and accessible `aria-label` on close buttons.
- **Tables on Mobile**: Use responsive card layout or horizontal scroll with `whitespace-nowrap` on status badges so pills never squish or clip.
- **Forms**: Explicit `<label htmlFor="...">` on every input in `/studio`, `/dashboard`, `/admin`, RSVP, and Wishes.
- **Media**: Client-side image compression before R2 upload; respect `prefers-reduced-motion` for falling petals/particles.
