# Dojo style direction

**Status:** Proposed (replaces the arcade pixel-neon proposal, which was rejected).
**Look:** cool, clean and minimalist, like a quiet dojo: warm paper, ink, lots of space, one red accent.
**Stack:** NativeWind (Tailwind for React Native) and React Native Reusables (shadcn-style components for React Native). Real shadcn/ui is web-only; Reusables keeps one codebase for phone and web, and its plain, unopinionated components suit a minimal look.

## Principles
1. **Calm and readable.** The learner's eyes go to the Portuguese and English text, not to decoration.
2. **Restraint.** One accent colour, thin lines, no gradients, no glow. Every element earns its place.
3. **Space.** Generous padding and line height; fewer things per screen.
4. **Existing behaviour stays.** testIDs, 44pt tap targets and all tests keep working through the restyle.
5. **Accessible by default.** Text contrast of at least 4.5:1, state never shown by colour alone, motion that respects reduced-motion settings.

## Palette (light first, to tune in UI-1)
| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#F6F2EA` | Screen background (warm off-white, like washi) |
| `panel` | `#FBF9F4` | Cards |
| `line` | `#D9D2C3` | Borders and dividers |
| `ink` | `#1B1B1B` | Main text, primary buttons |
| `ink-muted` | `#6B665C` | Secondary text (check contrast on `paper`) |
| `vermilion` | `#C8372D` | The single accent: cleared marks, focus, errors in the lesson flow |
| `success` | `#2F6B4F` | Correct answers (muted green) |

The belt colours in `BeltBadge` keep their real meaning and are not recoloured. A dark theme (charcoal `#141414` paper, bone `#EDE8DC` ink) follows after the light theme is approved.

## Type
- **Headings:** Shippori Mincho, a refined serif with a Japanese-inspired feel, semi-bold, for screen and card titles only.
- **Everything else:** Inter (regular and semi-bold) for body text, buttons, labels and story text.
- Portuguese accents (ã, ç, é, ê, ô, í, ú and capitals) are all present in both fonts (checked December 2026). Three sizes of heading, three of body.

## Shape and depth
- 1px lines in `line`, corner radius 4 to 6, no shadows. Separation comes from space and thin borders.
- Primary button: filled `ink` with `paper` text. Secondary: 1px `ink` outline. Pressed: slightly lighter fill, no movement.
- Progress: a thin 2px line, filled in `ink`. A finished pack gets a small red circular stamp (a hanko). Pack cards are numbered rows, not a game map.
- Optional later: a subtle tatami-grid texture on empty states, an ensō circle on completion screens.

## Components to restyle first
`Button` (primary, secondary, quiet; sizes sm/md/lg), `Card`, `ProgressBar` (thin line), `BeltBadge`, `ScreenContainer`, `CourseDirectionSelector`, plus a small `Stamp` for completed items. Reusables supplies the behaviour; we supply the tokens.

## Out of scope for now
Mascot art, the Reader, Games, Adventure and Review restyle, sound and screen transitions. They follow once tokens, base components and the hub are in.
