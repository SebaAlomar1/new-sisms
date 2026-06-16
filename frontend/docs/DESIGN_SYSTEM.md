# Balagh Design System

Centralized theme for the React + Tailwind v4 frontend. Colors are defined once and consumed via CSS variables, Tailwind utilities, and semantic class compositions.

## Token sources

| File | Purpose |
|------|---------|
| `src/theme/tokens.css` | CSS variables for light (`:root`) and dark (`.dark`) |
| `src/index.css` | `@theme inline` maps tokens to Tailwind (`bg-primary`, `text-text-main`, etc.) |
| `src/theme/colors.ts` | JS palette for charts (Recharts) |
| `src/theme/classes.ts` | Semantic UI class strings (buttons, cards, tables, nav) |

## Brand palette (Balagh civic navy)

| Token | Light | Role |
|-------|-------|------|
| `--palette-900` | `#071525` | Header, deep brand |
| `--palette-700` | `#154068` | Primary actions |
| `--palette-600` | `#1D5A94` | Primary hover, links |
| `--palette-500` | `#2D74B8` | Secondary |
| `--palette-400` | `#4D96D4` | Accent |
| `--brand-teal` | `#1A7A72` | Civic accent (transfers, trust) |
| `--success` | `#0D7A47` | Resolved / completed |
| `--warning` | `#B45309` | Needs attention |
| `--error` | `#C62828` | Errors, destructive |

Dark surfaces: main `#0B1220`, secondary `#111827`, surface `#162032`.

## Visual identity highlights

- **Header & hero**: diagonal navy gradient + soft mesh overlay (`--gradient-header-mesh`)
- **Primary buttons**: depth gradient (`--gradient-primary-btn`) with inset highlight
- **Cards / KPIs**: soft shadow lift on hover; stat cards include top accent bar + glow orb
- **Brand mark**: circular «ب» with gloss, shadow, and hover pulse (header + public pages)
- **App canvas**: subtle dot pattern + radial mesh behind dashboard content

## Theme toggle

- `ThemeToggle` dispatches `toggleTheme()` in `uiSlice`
- Persisted as `sisms_theme` in `localStorage` (`light` | `dark`)
- `html.dark` class drives Tailwind `dark:` variant and token overrides
- Inline script in `index.html` applies saved theme before paint

## Usage

Prefer semantic classes from `theme/classes.ts` or UI primitives in `components/ui/`:

```tsx
import { btnPrimary, cardPadding, pageTitle } from "../theme/classes";
import { Button, Input, Label, Card, Alert } from "../components/ui";
```

Do not use raw hex colors or arbitrary Tailwind color scales in feature components.

## Charts

Use `palette`, `chartSeriesColors`, and `incidentStatusColors` from `theme/colors.ts` for Recharts fills and strokes.
