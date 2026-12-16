# UI-6 visual and accessibility check (dojo style, hub)

**Date:** 16 December 2026. **Scope:** the hub (`/`) and the token preview (`/design`) in the web build (`pnpm run build:web`), checked in Chromium at 320, 390 and 768 dp widths. Native devices were not available for this check.

## Results

| Check | Result |
| --- | --- |
| Text contrast (4.5:1) | Pass for all 10 text pairs. Lowest: vermilion on paper 4.66, paper on vermilion 4.66, ink-muted on paper 5.11. Enforced by `__tests__/theme/contrast.test.ts`. |
| Control outline contrast (3:1) | Pass: ink on paper 15.4. Note: the `line` colour (1.35:1) is used only for decorative card borders and progress tracks, never as the only sign of a control. |
| Touch targets (44 x 44 dp) | Pass: 25 interactive elements on the hub, none smaller than 44 dp at any width. |
| Reflow at 320 dp | Pass: no horizontal overflow at 320, 390 or 768. The third pack button wraps onto its own row at 320. |
| Fonts | Shippori Mincho 600, Inter 400 and Inter 600 all loaded in the browser. Portuguese accents render (see `/design`). |
| Console errors | None on the hub at any width. |
| Screen reader labels | Unchanged. Every `accessibilityLabel` and testID from before the restyle is kept; hub tests (`HomeScreen.path`, `HomeScreen.review`, `index`) pass unchanged apart from added cases. The new `Stamp` is announced as "Pacote concluído". |

## Problems found and fixed in this check
1. The four mode tiles used `col(1, 2, 8)`, which leaves a gap on the right (about 20 dp at 390 dp, about 50 dp at 768 dp). They now use `flexBasis: '48%'` with `flexGrow: 1` and fill the row. Covered by a new test.
2. `/design` showed the old dark navigation header. The screen now has `headerShown: false`.

## Not verified (needs a person with a device)
- Status bar icon colour on iOS and Android: the hub sets `statusBarStyle: 'dark'`; other screens are still dark and should return to light icons.
- The stamp on a completed pack (no pack is complete in the screenshots).
- Native font rendering and the press feedback on the buttons.
- Dynamic type and large text settings.

## Screenshots
`hub-320.png`, `hub-390.png`, `hub-768.png` (full page) and `design-390.png`.

## Follow-up work
Proposed as milestone P2.7 "Dojo Screens": restyle the Reader, Games, Adventure, Review and Lesson screens and `CourseDirectionSelector`; remove `src/components/ui` and the dark tokens once nothing uses them; add motion that respects reduced-motion settings; decide on a dark theme.
